/**
 * @hook useOrders, useOrderCounts, useOrder, useOrderLive, useCancelOrder, useReviewItem, useProductImages
 * @feature orders
 * @purpose TanStack Query wrappers over ordersApi, cached per user.
 * @rules - The tab counters are meta.total of each status group (limit 1).
 *        - useOrderLive (socket /orders, docs/api/REALTIME.md): subscribes to the open order and refetches it, and the
 *          lists, on every `order.status.updated` for it and after each (re)subscribe. Polling stays as a fallback:
 *          an open order refetches every 2 minutes with sockets on, every 30 s without, until delivered or cancelled.
 *        - A cancel also refreshes the products' stock (given back) and the unread notifications count.
 * @used-by orders pages and dialogs
 */
import { useEffect } from "react"
import { useMutation, useQueries, useQuery, useQueryClient } from "@tanstack/react-query"
import { QUERY_POLICY, queryKeys, REALTIME_ENABLED } from "@/shared/api"
import { useAuth, useAuthStore } from "@/shared/auth"
import { refreshNotifications } from "@/shared/notifications/refresh-notifications"
import { createRefreshBatch } from "@/shared/lib/refresh-batch"
import { openSocket } from "@/shared/realtime/socket"
import { productOptions } from "@/features/products/queries"
import type { Id, Order, Product } from "@/shared/types/api"
import { ordersApi, type StatusGroup } from "../api"

export const PAGE_SIZE = 3
export const STATUS_GROUPS: StatusGroup[] = ["all", "in_progress", "completed", "cancelled_or_rejected"]

const useUserId = () => useAuth().user?.id

export function useOrders(group: StatusGroup, page: number, limit: number) {
  const userId = useUserId()
  return useQuery({
    ...QUERY_POLICY.orders,
    queryKey: queryKeys.orders.list(userId, { status_group: group, page, limit }),
    queryFn: ({ signal }) => ordersApi.list(group, page, limit, signal),
    placeholderData: (previous, query) => query?.queryKey[1] === userId ? previous : undefined,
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
    refetchInterval: (query) => (isFinal(query.state.data) ? false : REALTIME_ENABLED ? 120_000 : 30_000),
  })
}

/** Follows one order live while its page is open. A refused subscribe (NOT_FOUND) just leaves the polling. */
export function useOrderLive(id: Id) {
  const userId = useUserId()
  const isCustomer = useAuth().user?.role === "customer"
  const client = useQueryClient()

  useEffect(() => {
    if (!REALTIME_ENABLED || userId === undefined || !isCustomer) return
    const batch = createRefreshBatch<undefined>(async () => {
      if (useAuthStore.getState().user?.id !== userId) return
      await Promise.all([
        client.invalidateQueries({ queryKey: queryKeys.orders.one(userId, id) }),
        client.invalidateQueries({ queryKey: queryKeys.orders.lists(userId) }),
      ])
    }, () => undefined)
    const refresh = () => void batch.enqueue(undefined)
    const { socket, close } = openSocket("/orders")
    socket.on("connect", () => {
      // Whatever the reply (ok, NOT_FOUND or a 5 s timeout), refetch over REST: the page never depends on the socket.
      socket.timeout(5000).emit("order.subscribe", { order_id: String(id) }, () => {
        if (socket.connected) refresh() // recovers what changed while disconnected
      })
    })
    socket.on("order.status.updated", (event: { order_id: string }) => {
      if (event.order_id === String(id)) refresh()
    })
    return () => {
      batch.cancel()
      close()
    }
  }, [client, userId, isCustomer, id])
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
        refreshNotifications(client, userId, "unread"),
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
      ...productOptions(id),
      staleTime: QUERY_POLICY.reference.staleTime,
      select: (product: Product) => product.images[0]?.image_url ?? "",
    })),
  })
  return Object.fromEntries(unique.map((id, i) => [id, results[i].isError ? "" : results[i].data]))
}
