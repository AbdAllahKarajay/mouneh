import { useQuery } from "@tanstack/react-query"
import { grandmaPageOptions } from "@/features/grandmas/api"
import { toCardData as toGrandmaCard } from "@/features/grandmas/mappers"
import { toCardData as toProductCard } from "@/features/products/mappers"
import { listProducts, productPageOptions } from "@/features/products/queries"
import { QUERY_POLICY, queryKeys } from "@/shared/api"
import { toGrandmaOfMonth, toSeasonBox } from "./mappers"
import type { SeasonBox } from "./types"

export function useBestSellers() {
  return useQuery({
    ...productPageOptions({ sort: "most_ordered", limit: 4 }),
    select: ({ data }) => data.slice(0, 4).map(toProductCard),
  })
}

export function useHomeGrandmas() {
  return useQuery({
    ...grandmaPageOptions({ limit: 4 }),
    select: ({ data }) => data.slice(0, 4).map(toGrandmaCard),
  })
}

export function useGrandmaOfTheMonth() {
  return useQuery({
    ...grandmaPageOptions({ is_grandma_of_month: true, limit: 1 }),
    select: ({ data: [grandma] }) => grandma ? toGrandmaOfMonth(grandma) : null,
  })
}

export function useSeasonBoxes() {
  return useQuery({
    ...QUERY_POLICY.catalog,
    queryKey: [...queryKeys.products, "season-boxes"],
    queryFn: async ({ signal }) => {
      const boxes: SeasonBox[] = []
      for (let page = 1; ; page++) {
        const { data, meta } = await listProducts({ is_box: true, page, limit: 100 }, signal)
        boxes.push(...data.filter((product) => product.season).map(toSeasonBox))
        if (boxes.length >= 4 || page >= meta.total_pages) return boxes.slice(0, 4)
      }
    },
  })
}
