/**
 * @hook useOrders, useOrderCounts, useOrder, useCancelOrder, useReviewItem, useProductImages
 * @feature orders
 * @purpose TanStack Query wrappers over ordersApi, cached per user.
 * @rules - The tab counters are meta.total of each status group (limit 1).
 *        - An open order refetches every 30 s until it is delivered or cancelled, so tracking moves by itself.
 * @used-by orders pages and dialogs
 */
import { keepPreviousData, useMutation, useQueries, useQuery, useQueryClient } from "@tanstack/react-query"
import { useAuth } from "@/shared/auth"
import type { Id, Order } from "@/shared/types/api"
import { ordersApi, type StatusGroup } from "../api"

export const PAGE_SIZE = 3
export const STATUS_GROUPS: StatusGroup[] = ["all", "in_progress", "completed", "cancelled_or_rejected"]

function useOrdersKey() {
  const { user } = useAuth()
  return ["orders", user?.id] as const
}

export function useOrders(group: StatusGroup, page: number) {
  return useQuery({
    queryKey: [...useOrdersKey(), "list", group, page],
    queryFn: () => ordersApi.list(group, page, PAGE_SIZE),
    placeholderData: keepPreviousData,
  })
}

export function useOrderCounts(): Partial<Record<StatusGroup, number>> {
  const key = useOrdersKey()
  const results = useQueries({
    queries: STATUS_GROUPS.map((group) => ({
      queryKey: [...key, "count", group],
      queryFn: () => ordersApi.list(group, 1, 1).then((page) => page.meta.total),
    })),
  })
  return Object.fromEntries(STATUS_GROUPS.map((group, i) => [group, results[i].data]))
}

const isFinal = (order: Order | undefined) => order?.status === "delivered" || order?.status === "cancelled"

export function useOrder(id: Id) {
  return useQuery({
    queryKey: [...useOrdersKey(), "one", id],
    queryFn: () => ordersApi.get(id),
    refetchInterval: (query) => (isFinal(query.state.data) ? false : 30_000),
    retry: (count, err) => count < 2 && (err as { status?: number }).status !== 404,
  })
}

export function useCancelOrder(id: Id) {
  const client = useQueryClient()
  const key = useOrdersKey()
  return useMutation({
    mutationFn: (reason?: string) => ordersApi.cancel(id, reason),
    onSuccess: (order) => client.setQueryData([...key, "one", id], order),
    onSettled: () => client.invalidateQueries({ queryKey: key }),
  })
}

export function useReviewItem(orderId: Id) {
  const client = useQueryClient()
  const key = useOrdersKey()
  return useMutation({
    mutationFn: ({ itemId, rating, comment }: { itemId: Id; rating: number; comment?: string }) =>
      ordersApi.review(orderId, { reviews: [{ order_item_id: String(itemId), rating, comment }] }),
    onSettled: () => client.invalidateQueries({ queryKey: [...key, "one", orderId] }),
  })
}

/** Product id → first image. Missing products (hidden, deleted) simply have no picture. */
export function useProductImages(ids: Id[]): Record<Id, string | undefined> {
  const unique = [...new Set(ids)]
  const results = useQueries({
    queries: unique.map((id) => ({
      queryKey: ["product-image", id],
      queryFn: () => ordersApi.product(id).then((p) => p.images[0]?.image_url ?? ""),
      staleTime: 10 * 60_000,
      retry: false,
    })),
  })
  return Object.fromEntries(unique.map((id, i) => [id, results[i].data || undefined]))
}
