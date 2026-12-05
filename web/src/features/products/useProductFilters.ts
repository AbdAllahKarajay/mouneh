import { useState } from "react"
import { useSearchParams } from "react-router-dom"
import { useProducts } from "./api"
import { useCategories, useSeasons } from "./catalog-api"
import { CATEGORY_LINK_NAMES } from "./data"
import type { FiltersState } from "./types"
import { useDebouncedSearch } from "@/shared/lib/useDebouncedSearch"
import { useGrandmas } from "@/features/grandmas/api"

const DEFAULT_FILTERS: FiltersState = {
  category: "all",
  grandmaId: "all",
  seasonId: "all",
  availability: [],
}

export function useProductFilters() {
  const [searchParams] = useSearchParams()
  const categories = useCategories()
  const seasons = useSeasons()
  const grandmas = useGrandmas("", true)
  const boxOnly = searchParams.get("is_box") === "true"
  const categoryParam = searchParams.get("category") ?? (boxOnly ? "boxes" : "all")
  const categoryOptions = categories.data?.map(({ id, name }) => ({ id: String(id), label: name })) ?? []
  const seasonOptions = seasons.data?.map(({ id, name }) => ({ id: String(id), label: name })) ?? []
  const initialCategory = categoryOptions.find(({ id, label }) =>
    id === categoryParam || label === CATEGORY_LINK_NAMES[categoryParam],
  )?.id ?? "all"
  const initial = { ...DEFAULT_FILTERS, category: initialCategory }

  const [draftOverride, setDraft] = useState<FiltersState>()
  const [appliedOverride, setApplied] = useState<FiltersState>()
  const search = useDebouncedSearch()

  const draft = draftOverride ?? initial
  const waitingForCategory = !appliedOverride && categoryParam !== "all" && !categories.data
  const products = useProducts(appliedOverride ?? initial, search.term, {
    enabled: !waitingForCategory,
    isBox: boxOnly || undefined,
    channel: searchParams.get("channel") === "shipping" ? "shipping" : undefined,
  })

  const updateDraft = (patch: Partial<FiltersState>) =>
    setDraft((prev) => ({ ...(prev ?? initial), ...patch }))

  const apply = () => {
    search.submit()
    setApplied(draft)
  }

  const reset = () => {
    setDraft(DEFAULT_FILTERS)
    setApplied(DEFAULT_FILTERS)
    search.setValue("")
  }

  return {
    draft,
    search,
    categoryOptions,
    seasonOptions,
    grandmaOptions: grandmas.data?.map(({ id, name }) => ({ id, label: name })) ?? [],
    grandmas,
    categories,
    seasons,
    products: products.data ?? [],
    pageEnd: products.pageEnd,
    total: products.total,
    isPending: search.term === null || (waitingForCategory ? categories.isPending : products.isPending),
    isError: waitingForCategory ? categories.isError : products.isError,
    refetch: waitingForCategory ? categories.refetch : products.retry,
    updateDraft,
    apply,
    reset,
  }
}
