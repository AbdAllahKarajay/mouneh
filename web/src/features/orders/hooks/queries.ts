/**
 * @hook useOrders, useOrderCounts, useOrder, useCancelOrder, useReviewItem, useProductImages
 * @feature orders
 * @purpose TanStack Query wrappers over ordersApi, cached per user.
 * @rules - The tab counters are meta.total of each status group (limit 1).
 *        - An open order refetches every 30 s until it is delivered or cancelled, so tracking moves by itself.
 *        - A cancel also refreshes the products' stock (given back) and the unread notifications count.
 * @used-by orders pages and dialogs
 */
import { keepPreviousData, useMutation, useQueries, useQuery, useQueryClient } from "@tanstack/react-query"
import { QUERY_POLICY, queryKeys } from "@/shared/api"
import { useAuth } from "@/shared/auth"
import type { Id, Order } from "@/shared/types/api"
import { ordersApi, type StatusGroup } from "../api"

export const PAGE_SIZE = 3
export const STATUS_GROUPS: StatusGroup[] = ["all", "in_progress", "completed", "cancelled_or_rejected"]

const useUserId = () => useAuth().user?.id

export function useOrders(group: StatusGroup, page: number, limit: number) {
  return useQuery({
    ...QUERY_POLICY.orders,
    queryKey: queryKeys.orders.list(useUserId(), { status_group: group, page, limit }),
    queryFn: ({ signal }) => ordersApi.list(group, page, limit, signal),
    placeholderData: keepPreviousData,
  })
}

export function useOrderCounts(): Partial<Record<StatusGroup, number>> {
  const userId = useUserId()
  const results = useQueries({
    queries: STATUS_GROUPS.map((group) => ({
      ...QUERY_POLICY.orders,
      queryKey: queryKeys.orders.list(userId, { status_group: group, page: 1, limit: 1, count: true }),
      queryFn: ({ signal }: { signal: AbortSignal }) =>
        ordersApi.list(group, 1, 1, signal).then((page) => page.meta.total),
    })),
  })
  return Object.fromEntries(STATUS_GROUPS.map((group, i) => [group, results[i].data]))
}

const isFinal = (order: Order | undefined) => order?.status === "delivered" || order?.status === "cancelled"

export function useOrder(id: Id) {
  return useQuery({
    ...QUERY_POLICY.order,
    queryKey: queryKeys.orders.one(useUserId(), id),
    queryFn: ({ signal }) => ordersApi.get(id, signal),
    refetchInterval: (query) => (isFinal(query.state.data) ? false : 30_000),
  })
}

export function useCancelOrder(id: Id) {
  const client = useQueryClient()
  const userId = useUserId()
  return useMutation({
    mutationFn: (reason?: string) => ordersApi.cancel(id, reason),
    onSuccess: (order) => client.setQueryData(queryKeys.orders.one(userId, id), order),
    // Also after a failure: 409 means the order moved on without us.
    onSettled: () =>
      Promise.all([
        client.invalidateQueries({ queryKey: queryKeys.orders.lists(userId) }),
        client.invalidateQueries({ queryKey: queryKeys.orders.one(userId, id) }),
        client.invalidateQueries({ queryKey: queryKeys.products }),
        client.invalidateQueries({ queryKey: queryKeys.notifications.unread(userId) }),
      ]),
  })
}

export function useReviewItem(orderId: Id) {
  const client = useQueryClient()
  const userId = useUserId()
  return useMutation({
    mutationFn: ({ itemId, rating, comment }: { itemId: Id; rating: number; comment?: string }) =>
      ordersApi.review(orderId, { reviews: [{ order_item_id: String(itemId), rating, comment }] }),
    onSettled: () => client.invalidateQueries({ queryKey: queryKeys.orders.one(userId, orderId) }),
  })
}

/** Product id → first image: undefined while loading, "" when there is none (hidden or deleted products, errors). */
export function useProductImages(ids: Id[]): Record<Id, string | undefined> {
  const unique = [...new Set(ids)]
  const results = useQueries({
    queries: unique.map((id) => ({
      ...QUERY_POLICY.reference,
      queryKey: queryKeys.productImage(id),
      queryFn: ({ signal }: { signal: AbortSignal }) => ordersApi.product(id, signal).then((p) => p.images[0]?.image_url ?? ""),
    })),
  })
  return Object.fromEntries(unique.map((id, i) => [id, results[i].isError ? "" : results[i].data]))
}
