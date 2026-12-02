import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { http } from "@/api/client"
import type { operations } from "@/api/schema"
import { toCardData } from "./mappers"

type ListGrandmas = operations["listGrandmas"]
type GrandmaPage = ListGrandmas["responses"][200]["content"]["application/json"]

export async function listGrandmas(params: ListGrandmas["parameters"]["query"], signal?: AbortSignal) {
  const { data } = await http.get<GrandmaPage>("/grandmas", { params, signal })
  return data
}

export function useGrandmas(query: string) {
  const params = { q: Array.from(query.trim()).slice(0, 100).join("") || undefined, limit: 100 }

  return useQuery({
    queryKey: ["grandmas", params],
    queryFn: async ({ signal }) => (await listGrandmas(params, signal)).data.map(toCardData),
    placeholderData: keepPreviousData,
  })
}
