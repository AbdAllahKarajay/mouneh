/**
 * @hook useApiQuery
 * @feature shared
 * @purpose Read-query state for feature hooks, on top of TanStack Query: normalized ApiError,
 *          first-load flag, background-fetch flag, refetch.
 * @data Calls the feature's fetcher (feature API service) with an AbortSignal.
 * @rules - `queryKey` comes from queryKeys, `policy` from QUERY_POLICY.
 *        - `keepPrevious`: keep the previous rows visible while a new page / filter loads.
 *        - Data already shown stays when a background refresh fails (toast from query-client),
 *          except 401 / 403 / 404 which replace it.
 * @uses useQuery, query-config
 * @used-by feature read hooks, useListQuery
 */
import { keepPreviousData, useQuery, type QueryKey } from "@tanstack/react-query"

import { toApiError } from "@/shared/lib/api/api-error"
import type { QueryPolicy } from "@/shared/lib/query/query-config"

type ApiQueryOptions<T> = {
  queryKey: QueryKey
  queryFn: (signal: AbortSignal) => Promise<T>
  policy: QueryPolicy
  enabled?: boolean
  keepPrevious?: boolean
  /** Edit forms: always request on open and hide any cached copy until the answer arrives. */
  alwaysFresh?: boolean
}

export function useApiQuery<T>({ queryKey, queryFn, policy, enabled = true, keepPrevious = false, alwaysFresh = false }: ApiQueryOptions<T>) {
  const query = useQuery<T>({
    queryKey,
    queryFn: ({ signal }) => queryFn(signal),
    ...policy,
    enabled,
    ...(alwaysFresh ? { refetchOnMount: "always", refetchOnWindowFocus: false, refetchOnReconnect: false } : {}),
    ...(keepPrevious ? { placeholderData: keepPreviousData } : {}),
  })
  const apiError = query.error ? toApiError(query.error) : null
  const data = alwaysFresh && !(query.isFetchedAfterMount && query.isSuccess) ? undefined : query.data
  const replacesData = apiError?.kind === "forbidden" || apiError?.kind === "not_found" || apiError?.kind === "unauthorized"

  return {
    data,
    error: apiError && (data === undefined || replacesData) ? apiError : null,
    /** First load only (nothing to show yet). */
    isLoading: query.isLoading,
    /** Any request running, including background refreshes and page changes. */
    isFetching: query.isFetching,
    isPlaceholderData: query.isPlaceholderData,
    isRetrying: query.isFetching && query.isError,
    refetch: () => void query.refetch(),
  }
}
