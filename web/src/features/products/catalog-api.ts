import { useQuery } from "@tanstack/react-query"
import { apiClient as http } from "@/shared/api/api-client"
import type { components } from "@/shared/types/api/schema"

type Schemas = components["schemas"]
type Category = Schemas["Category"]
type Season = Schemas["Season"]
type SeasonPage = Schemas["SeasonPage"]

const referenceStaleTime = 60_000

export async function listCategories(signal?: AbortSignal) {
  const { data } = await http.get<Category[]>("/categories", { signal, authenticated: false })
  return data
}

export async function listSeasons(signal?: AbortSignal) {
  const seasons: Season[] = []
  for (let page = 1; ; page++) {
    const { data } = await http.get<SeasonPage>("/seasons", {
      params: { page, limit: 100 },
      signal,
      authenticated: false,
    })
    seasons.push(...data.data)
    if (page >= data.meta.total_pages) return seasons
  }
}

export function useCategories() {
  return useQuery({
    queryKey: ["categories"],
    staleTime: referenceStaleTime,
    queryFn: ({ signal }) => listCategories(signal),
  })
}

export function useSeasons() {
  return useQuery({
    queryKey: ["seasons"],
    staleTime: referenceStaleTime,
    queryFn: ({ signal }) => listSeasons(signal),
  })
}
