/**
 * @hook useCategories, useSeasons
 * @feature taxonomy
 * @purpose Load the categories / seasons lists and show them a page at a time.
 * @data taxonomyApi through useApiQuery.
 * @rules - The Swagger returns the full list (no page / limit, §12 Q10), so pages of 10 are cut
 *          from the loaded list here to keep the "every list is paginated" rule. Switch to
 *          server-side paging if the Backend adds it.
 *        - No UI logic.
 * @uses taxonomyApi, useApiQuery
 * @used-by TaxonomyPage
 */
import { useCallback, useState } from "react"

import { taxonomyApi } from "@/features/taxonomy/api/taxonomy.api"
import { useApiQuery } from "@/shared/hooks/useApiQuery"

export const TAXONOMY_PAGE_SIZE = 10

function usePagedList<T>(key: string, load: (signal: AbortSignal) => Promise<T[]>) {
  const [page, setPage] = useState(1)
  const fetcher = useCallback((signal: AbortSignal) => load(signal), [load])
  const result = useApiQuery(key, fetcher, { keepPreviousData: true })
  const all = result.data ?? []
  const lastPage = Math.max(1, Math.ceil(all.length / TAXONOMY_PAGE_SIZE))
  const current = Math.min(page, lastPage)
  return {
    ...result,
    rows: all.slice((current - 1) * TAXONOMY_PAGE_SIZE, current * TAXONOMY_PAGE_SIZE),
    total: all.length,
    page: current,
    setPage,
  }
}

export function useCategories() {
  return usePagedList("taxonomy:categories", taxonomyApi.categories)
}

export function useSeasons() {
  return usePagedList("taxonomy:seasons", taxonomyApi.seasons)
}
