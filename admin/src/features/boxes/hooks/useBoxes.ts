/**
 * @hook useBoxes, useBoxLookups, useGrandmaContent, useVoiceMessages
 * @feature boxes
 * @purpose Read state for the boxes screen: the paged boxes list (search + status), the form
 *          lookups (grandmas, categories, seasons), the selected grandma's products and voice
 *          messages.
 * @data boxesApi through useApiQuery; a null grandma id disables the grandma-scoped queries.
 * @rules No UI logic. Server-side search and paging for boxes.
 * @uses boxesApi, useApiQuery, useDebouncedValue
 * @used-by BoxesPage, BoxFormDialog, VoiceMessagesPanel
 */
import { useCallback, useState } from "react"

import { boxesApi } from "@/features/boxes/api/boxes.api"
import type { BoxesQuery, ProductStatus } from "@/features/boxes/types/box.types"
import { useApiQuery } from "@/shared/hooks/useApiQuery"
import { useDebouncedValue } from "@/shared/hooks/useDebouncedValue"

export const BOXES_PAGE_SIZE = 20

export function useBoxes() {
  const [page, setPage] = useState(1)
  const [search, setSearchText] = useState("")
  const [status, setStatusValue] = useState<ProductStatus | undefined>()
  const q = useDebouncedValue(search.trim())

  const query: BoxesQuery = { page, limit: BOXES_PAGE_SIZE, ...(q ? { q } : {}), ...(status ? { status } : {}) }
  const key = JSON.stringify(query)
  const fetcher = useCallback((signal: AbortSignal) => boxesApi.list(JSON.parse(key) as BoxesQuery, signal), [key])
  const result = useApiQuery(`boxes:${key}`, fetcher, { keepPreviousData: true })

  return {
    ...result,
    page,
    setPage,
    search,
    setSearch: (value: string) => {
      setSearchText(value)
      setPage(1)
    },
    status,
    setStatus: (value: ProductStatus | undefined) => {
      setStatusValue(value)
      setPage(1)
    },
    hasFilters: Boolean(q || status),
  }
}

export function useGrandmaOptions() {
  return useApiQuery("boxes:grandmas", boxesApi.grandmas)
}

export function useBoxLookups() {
  return {
    grandmas: useGrandmaOptions(),
    categories: useApiQuery("boxes:categories", boxesApi.categories),
    seasons: useApiQuery("boxes:seasons", boxesApi.seasons),
  }
}

export function useGrandmaContent(grandmaId: string | null) {
  const products = useCallback((signal: AbortSignal) => boxesApi.grandmaProducts(grandmaId ?? "", signal), [grandmaId])
  return useApiQuery(grandmaId ? `boxes:grandma-products:${grandmaId}` : null, products)
}

export function useVoiceMessages(grandmaId: string | null) {
  const fetcher = useCallback((signal: AbortSignal) => boxesApi.voiceMessages(grandmaId ?? "", signal), [grandmaId])
  return useApiQuery(grandmaId ? `boxes:voice:${grandmaId}` : null, fetcher)
}
