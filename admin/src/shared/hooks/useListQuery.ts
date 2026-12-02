/**
 * @hook useListQuery
 * @feature shared
 * @purpose One paginated table request: rows stay visible while paging / filtering, the next
 *          page is prefetched, and a page past the end returns to the last page.
 * @data `fetchPage(params, signal)` from the feature API service.
 * @rules - The key uses normalized params; the request uses the full params.
 *        - Prefetching is skipped when the policy has no staleTime (it would be refetched anyway).
 *        - `params` must be memoized (useListParams / useMemo).
 * @uses useApiQuery, queryKeys
 * @used-by feature list hooks
 */
import { useQueryClient, type QueryKey } from "@tanstack/react-query"
import { useEffect } from "react"

import { useApiQuery } from "@/shared/hooks/useApiQuery"
import type { QueryPolicy } from "@/shared/lib/query/query-config"
import { normalizeParams, type QueryParams } from "@/shared/lib/query/query-keys"
import type { PaginatedResponse, PaginationParams } from "@/shared/types/pagination"

type ListQueryOptions<TItem, TParams extends PaginationParams> = {
  params: TParams
  defaults: Partial<TParams>
  key: (params: QueryParams) => QueryKey
  fetchPage: (params: TParams, signal: AbortSignal) => Promise<PaginatedResponse<TItem>>
  policy: QueryPolicy
  /** Corrects a page past the end (replace, no history entry). */
  correctPage: (page: number) => void
  enabled?: boolean
}

export function useListQuery<TItem, TParams extends PaginationParams>({
  params,
  defaults,
  key,
  fetchPage,
  policy,
  correctPage,
  enabled = true,
}: ListQueryOptions<TItem, TParams>) {
  const client = useQueryClient()
  const result = useApiQuery({
    queryKey: key(normalizeParams(params, defaults)),
    queryFn: (signal) => fetchPage(params, signal),
    policy,
    enabled,
    keepPrevious: true,
  })

  const totalPages = result.isPlaceholderData ? undefined : result.data?.meta.total_pages

  useEffect(() => {
    if (totalPages !== undefined && totalPages >= 1 && params.page > totalPages) correctPage(totalPages)
  }, [correctPage, params.page, totalPages])

  const hasNext = enabled && policy.staleTime > 0 && totalPages !== undefined && params.page < totalPages
  useEffect(() => {
    if (!hasNext) return
    const next = { ...params, page: params.page + 1 }
    void client.prefetchQuery({
      queryKey: key(normalizeParams(next, defaults)),
      queryFn: ({ signal }) => fetchPage(next, signal),
      staleTime: policy.staleTime,
      gcTime: policy.gcTime,
      retry: false,
    })
    // key / fetchPage / defaults / policy are fixed per list; only the URL query changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [client, hasNext, params])

  return result
}
