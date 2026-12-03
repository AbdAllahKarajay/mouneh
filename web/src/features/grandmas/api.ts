import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { apiClient as http } from "@/shared/api/api-client"
import type { operations } from "@/shared/types/api/schema"
import { toCardData } from "./mappers"

type ListGrandmas = operations["listGrandmas"]
export type GrandmaPage = ListGrandmas["responses"][200]["content"]["application/json"]

export async function listGrandmas(params: ListGrandmas["parameters"]["query"], signal?: AbortSignal) {
  const { data } = await http.get<GrandmaPage>("/grandmas", { params, signal, authenticated: false })
  return data
}

export function useGrandmas(query: string) {
  const params = { q: Array.from(query.trim()).slice(0, 100).join("") || undefined, limit: 100 }

  return useQuery({
    queryKey: ["grandmas", params],
    queryFn: async ({ signal }) => {
      const grandmas = []
      for (let page = 1; ; page++) {
        const { data, meta } = await listGrandmas({ ...params, page }, signal)
        grandmas.push(...data.map(toCardData))
        if (page >= meta.total_pages) return grandmas
      }
    },
    placeholderData: keepPreviousData,
  })
}
