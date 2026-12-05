import { useQuery } from "@tanstack/react-query"
import { apiClient as http } from "@/shared/api/api-client"
import { QUERY_POLICY, queryKeys } from "@/shared/api"
import { collectPages } from "@/shared/api/pagination"
import type { components } from "@/shared/types/api/schema"

type Schemas = components["schemas"]
type Category = Schemas["Category"]
type SeasonPage = Schemas["SeasonPage"]

export async function listCategories(signal?: AbortSignal) {
  const { data } = await http.get<Category[]>("/categories", { signal, authenticated: false })
  return data
}

export function listSeasons(signal?: AbortSignal) {
  return collectPages(async (page) => {
    const { data } = await http.get<SeasonPage>("/seasons", {
      params: { page, limit: 100 },
      signal,
      authenticated: false,
    })
    return data
  })
}

export function useCategories() {
  return useQuery({
    ...QUERY_POLICY.catalogReference,
    queryKey: queryKeys.categories,
    queryFn: ({ signal }) => listCategories(signal),
  })
}

export function useSeasons() {
  return useQuery({
    ...QUERY_POLICY.catalogReference,
    queryKey: queryKeys.seasons,
    queryFn: ({ signal }) => listSeasons(signal),
  })
}
