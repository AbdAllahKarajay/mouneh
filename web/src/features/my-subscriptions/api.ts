/**
 * @service mySubscriptionsApi · @hook useMySubscriptions, useSubscriptions, useSubscription, useRequestCancellation
 * @feature my-subscriptions
 * @purpose The customer's subscriptions: lists by status, details, cancellation request.
 * @rules - The API filters by one status, so a tab merges two lists (limit 100 each): current = active + pending_payment,
 *          past = completed + cancelled. Newest first.
 *        - Deliveries come only with the details, so each visible card also loads its details (next delivery, progress).
 * @used-by MySubscriptionsPage, SubscriptionDetailsPage
 * @spec swagger GET /subscriptions, GET /subscriptions/{id}, POST /subscriptions/{id}/cancellation-requests
 */
import { useMutation, useQueries, useQuery, useQueryClient } from "@tanstack/react-query"
import { apiRequest, QUERY_POLICY, queryKeys, type PaginatedResponse } from "@/shared/api"
import { useAuth } from "@/shared/auth"
import type { Id, Subscription, SubscriptionCancellationRequest, SubscriptionStatus } from "@/shared/types/api"

const mySubscriptionsApi = {
  list: (status: SubscriptionStatus, signal?: AbortSignal) =>
    apiRequest<PaginatedResponse<Subscription>>({ url: "/subscriptions", params: { status, page: 1, limit: 100 }, signal }),
  get: (id: Id, signal?: AbortSignal) => apiRequest<Subscription>({ url: `/subscriptions/${id}`, signal }),
  requestCancellation: (id: Id, reason?: string) =>
    apiRequest<SubscriptionCancellationRequest>({
      method: "POST",
      url: `/subscriptions/${id}/cancellation-requests`,
      data: reason ? { reason } : {},
    }),
}

export type SubscriptionTab = "current" | "past"

const STATUSES: SubscriptionStatus[] = ["active", "pending_payment", "completed", "cancelled"]
const tabOf = (status: SubscriptionStatus): SubscriptionTab =>
  status === "active" || status === "pending_payment" ? "current" : "past"

const useUserId = () => useAuth().user?.id

export function useMySubscriptions() {
  const userId = useUserId()
  return useQueries({
    queries: STATUSES.map((status) => ({
      ...QUERY_POLICY.subscriptions,
      queryKey: queryKeys.subscriptions.list(userId, status),
      queryFn: ({ signal }: { signal: AbortSignal }) => mySubscriptionsApi.list(status, signal),
    })),
    combine: (results) => {
      const all = results
        .flatMap((r) => r.data?.data ?? [])
        .sort((a, b) => b.created_at.localeCompare(a.created_at))
      return {
        byTab: {
          current: all.filter((s) => tabOf(s.status) === "current"),
          past: all.filter((s) => tabOf(s.status) === "past"),
        },
        isPending: results.some((r) => r.isPending),
        isError: results.some((r) => r.isError),
        refetch: () => results.forEach((r) => void r.refetch()),
      }
    },
  })
}

const detailQuery = (userId: Id | undefined, id: Id) => ({
  ...QUERY_POLICY.subscriptions,
  queryKey: queryKeys.subscriptions.one(userId, String(id)),
  queryFn: ({ signal }: { signal: AbortSignal }) => mySubscriptionsApi.get(id, signal),
})

/** Details of the visible cards (next delivery); a failed one just shows no date. */
export function useSubscriptions(ids: Id[]): Record<Id, Subscription | undefined> {
  const userId = useUserId()
  const results = useQueries({ queries: ids.map((id) => detailQuery(userId, id)) })
  return Object.fromEntries(ids.map((id, i) => [id, results[i].data]))
}

export function useSubscription(id: Id) {
  return useQuery(detailQuery(useUserId(), id))
}

export function useRequestCancellation(id: Id) {
  const client = useQueryClient()
  const userId = useUserId()
  return useMutation({
    mutationFn: (reason?: string) => mySubscriptionsApi.requestCancellation(id, reason),
    onSettled: () => client.invalidateQueries({ queryKey: queryKeys.subscriptions.all(userId) }),
  })
}
