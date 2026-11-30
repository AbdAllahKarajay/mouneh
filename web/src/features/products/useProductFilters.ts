import { useState } from "react"
import { useSearchParams } from "react-router-dom"
import { CATEGORY_OPTIONS } from "./data"
import { useProducts } from "./api"
import type { CategoryFilter, FiltersState } from "./types"

const DEFAULT_FILTERS: FiltersState = {
  category: "all",
  grandmaId: "all",
  seasonId: "all",
  availability: [],
}

function readCategory(value: string | null): CategoryFilter {
  return CATEGORY_OPTIONS.find((option) => option.id === value)?.id ?? "all"
}

export function useProductFilters() {
  const [searchParams] = useSearchParams()

  const [initial] = useState<FiltersState>(() => ({
    ...DEFAULT_FILTERS,
    category: readCategory(searchParams.get("category")),
  }))

  const [draft, setDraft] = useState<FiltersState>(initial)
  const [applied, setApplied] = useState<FiltersState>(initial)
  const [query, setQuery] = useState("")

  const { data, isPending, isError, refetch } = useProducts(applied, query)

  const updateDraft = (patch: Partial<FiltersState>) =>
    setDraft((prev) => ({ ...prev, ...patch }))

  const apply = () => setApplied(draft)

  const reset = () => {
    setDraft(DEFAULT_FILTERS)
    setApplied(DEFAULT_FILTERS)
    setQuery("")
  }

  return {
    draft,
    query,
    setQuery,
    products: data ?? [],
    isPending,
    isError,
    refetch,
    updateDraft,
    apply,
    reset,
  }
}