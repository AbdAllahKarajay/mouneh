import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { http } from "@/api/client"
import type { components } from "@/api/schema"
import { toCardData } from "./mappers"
import type { FiltersState, ProductAvailability } from "./types"

type ProductPage = components["schemas"]["ProductPage"]


export const CATEGORY_IDS: Record<string, string> = { cooked: "1", mouneh: "2", boxes: "3" }
const GRANDMA_IDS: Record<string, string> = { "um-ahmad": "1", "um-khaled": "2" }
const SEASON_IDS: Record<string, string> = { winter: "1", eid: "2" }

const toApiAvailability = (a: ProductAvailability) =>
  a === "preorder" ? "made_to_order" : a

export function useProducts(filters: FiltersState, query: string) {
  const params = {
    q: query.trim() || undefined,
    category_id: CATEGORY_IDS[filters.category],
    grandma_id: GRANDMA_IDS[filters.grandmaId],
    season_id: SEASON_IDS[filters.seasonId],
    availability:
      filters.availability.length === 1
        ? toApiAvailability(filters.availability[0])
        : undefined,
    limit: 100,
  }

  return useQuery({
    queryKey: ["products", params, filters.availability],
    queryFn: async () => {
      const { data } = await http.get<ProductPage>("/products", { params })
      return data.data
        .map(toCardData)
        .filter(
          (p) =>
            filters.availability.length === 0 ||
            filters.availability.includes(p.availability)
        )
    },
    placeholderData: keepPreviousData, 
  })
}