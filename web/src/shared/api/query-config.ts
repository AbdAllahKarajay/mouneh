/**
 * @module shared/api/query-config
 * @purpose One place for cache times and retry rules of Part B queries (docs/BACKEND_NOTES.md §6).
 * @rules - Spread a policy into useQuery; the QueryClient itself belongs to Part A and keeps its defaults.
 *        - GET retries only on network / 5xx failures (twice), never on 4xx. Mutations never retry (library default).
 * @used-by every Part B query
 */
import { toApiError } from "./api-error"

const MIN = 60_000

export function retryTransient(count: number, err: unknown): boolean {
  const { status } = toApiError(err)
  return count < 2 && (status === 0 || status >= 500)
}

const policy = (staleTime: number, gcTime: number) => ({ staleTime, gcTime, retry: retryTransient })

export const QUERY_POLICY = {
  /** Zones, shipping countries, payment methods, product pictures. */
  reference: policy(30 * MIN, 60 * MIN),
  availability: policy(MIN, 5 * MIN),
  /** Profile and addresses. */
  account: policy(5 * MIN, 30 * MIN),
  orders: policy(30_000, 5 * MIN),
  order: policy(15_000, 5 * MIN),
  subscriptions: policy(MIN, 5 * MIN),
  unread: policy(30_000, 5 * MIN),
  /** Always refetched when opened: notifications list, payment status. */
  live: policy(0, 5 * MIN),
} as const
