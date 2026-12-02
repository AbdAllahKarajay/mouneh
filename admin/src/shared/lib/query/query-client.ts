/**
 * @module queryClient
 * @feature shared
 * @purpose The single TanStack Query client (cache) of the dashboard.
 * @rules - networkMode "always": when offline a request fails with the network error + retry
 *          button instead of waiting silently.
 *        - A failed background refresh keeps the shown data and reports one toast.
 *        - resetCache() runs on logout, on an ended session and when the user changes.
 * @uses QUERY_POLICY, shouldRetry
 * @used-by App, AuthProvider, shared hooks
 */
import { QueryCache, QueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { toApiError } from "@/shared/lib/api/api-error"
import { QUERY_POLICY, shouldRetry } from "@/shared/lib/query/query-config"
import { sharedLabels } from "@/shared/labels"

export const queryClient = new QueryClient({
  queryCache: new QueryCache({
    onError: (error, query) => {
      const { kind, message } = toApiError(error)
      if (query.state.data === undefined || kind === "unauthorized" || kind === "forbidden" || kind === "not_found") return
      toast.error(sharedLabels.toasts.refreshFailed, { id: "refresh-failed", description: message })
    },
  }),
  defaultOptions: {
    queries: {
      ...QUERY_POLICY.list,
      retry: shouldRetry,
      networkMode: "always",
      refetchOnReconnect: true,
    },
    mutations: { retry: false, networkMode: "always" },
  },
})

/** Cancels running requests and drops every cached response (no data may cross sessions). */
export function resetCache() {
  void queryClient.cancelQueries()
  queryClient.clear()
}
