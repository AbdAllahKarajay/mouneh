/**
 * @config QUERY_POLICY, shouldRetry
 * @feature shared
 * @purpose Central caching policy (staleTime / gcTime / focus) per kind of data, and the retry rule.
 * @rules - Reference data never refetches on window focus.
 *        - Retry: GET only, up to 2 times, only for network / timeout / 5xx. Never on 4xx, never
 *          on mutations.
 * @used-by query-client.ts, useApiQuery, useListQuery, reference-data
 */
import { toApiError } from "@/shared/lib/api/api-error"

const SECOND = 1000
const MINUTE = 60 * SECOND

export type QueryPolicy = {
  staleTime: number
  gcTime: number
  refetchOnWindowFocus: boolean
}

const reference = (staleMinutes: number, gcMinutes: number): QueryPolicy => ({
  staleTime: staleMinutes * MINUTE,
  gcTime: gcMinutes * MINUTE,
  refetchOnWindowFocus: false,
})
const live = (staleSeconds: number, gcMinutes = 5): QueryPolicy => ({
  staleTime: staleSeconds * SECOND,
  gcTime: gcMinutes * MINUTE,
  refetchOnWindowFocus: true,
})

export const QUERY_POLICY = {
  permissions: reference(30, 60),
  taxonomy: reference(15, 30),
  grandmaOptions: reference(10, 30),
  adminOptions: reference(5, 15),
  list: live(30),
  orderDetail: live(30),
  detail: live(60),
  activityLog: live(0, 1),
  dashboard: live(30),
} as const satisfies Record<string, QueryPolicy>

const MAX_RETRIES = 2

export function shouldRetry(failureCount: number, error: unknown): boolean {
  const { kind } = toApiError(error)
  return failureCount < MAX_RETRIES && (kind === "network" || kind === "timeout" || kind === "server")
}
