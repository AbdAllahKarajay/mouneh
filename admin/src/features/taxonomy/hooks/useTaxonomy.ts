/**
 * @hook useCategoriesList, useSeasonsList, useSaveCategory, useSaveSeason
 * @feature taxonomy
 * @purpose Show the categories / seasons a page at a time (pages in the URL) and save them.
 * @data Shared reference data (GET /admin/categories, /admin/seasons) and taxonomyApi.
 * @rules - Approved exception (Farah, 2026-12-02): the Swagger returns the full list without
 *          page / limit, so pages of 10 are cut here. No filtering is done locally.
 *        - Saving a category refetches categories only; saving a season, seasons only.
 * @uses useUrlParam, reference-data, useAppMutation
 * @used-by TaxonomyPage, TaxonomyFormDialogs
 */
import { taxonomyApi } from "@/features/taxonomy/api/taxonomy.api"
import type { CategoryInput, SeasonInput } from "@/features/taxonomy/types/taxonomy.types"
import { useAppMutation } from "@/shared/hooks/useAppMutation"
import { useUrlParam } from "@/shared/hooks/useListParams"
import { queryKeys } from "@/shared/lib/query/query-keys"
import { useCategories, useSeasons } from "@/shared/lib/reference/reference-data"
import { parsePage } from "@/shared/lib/url/param-parsers"
import { sharedLabels } from "@/shared/labels"

export const TAXONOMY_PAGE_SIZE = 10

function usePage<T>(param: string, all: readonly T[]) {
  const [page, setPage] = useUrlParam<number>(param, parsePage, 1)
  const lastPage = Math.max(1, Math.ceil(all.length / TAXONOMY_PAGE_SIZE))
  const current = Math.min(page ?? 1, lastPage)
  return {
    rows: all.slice((current - 1) * TAXONOMY_PAGE_SIZE, current * TAXONOMY_PAGE_SIZE),
    total: all.length,
    page: current,
    setPage: (next: number) => setPage(next),
  }
}

export function useCategoriesList() {
  const result = useCategories()
  return { ...result, ...usePage("categories_page", result.data ?? []) }
}

export function useSeasonsList() {
  const result = useSeasons()
  return { ...result, ...usePage("seasons_page", result.data ?? []) }
}

export function useSaveCategory() {
  return useAppMutation({
    mutationFn: ({ id, body }: { id: string | null; body: CategoryInput }) => taxonomyApi.saveCategory(id, body),
    invalidates: () => [queryKeys.categories()],
    successMessage: sharedLabels.toasts.saved,
  })
}

export function useSaveSeason() {
  return useAppMutation({
    mutationFn: ({ id, body }: { id: string | null; body: SeasonInput }) => taxonomyApi.saveSeason(id, body),
    invalidates: () => [queryKeys.seasons()],
    successMessage: sharedLabels.toasts.saved,
  })
}
