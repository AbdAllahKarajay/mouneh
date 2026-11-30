import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { http } from "@/api/client"
import type { components } from "@/api/schema"
import { toCardData } from "./mappers"

type GrandmaPage = components["schemas"]["GrandmaPage"]

export function useGrandmas(query: string) {
  const params = { q: query.trim() || undefined, limit: 100 }

  return useQuery({
    queryKey: ["grandmas", params],
    queryFn: async () => {
      const { data } = await http.get<GrandmaPage>("/grandmas", { params })
      return data.data.map(toCardData)
    },
    placeholderData: keepPreviousData,
  })
}