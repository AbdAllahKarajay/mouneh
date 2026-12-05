import { useQuery } from "@tanstack/react-query"
import { listGrandmas } from "@/features/grandmas/api"
import { toCardData as toGrandmaCard } from "@/features/grandmas/mappers"
import { toCardData as toProductCard } from "@/features/products/mappers"
import { listProducts } from "@/features/products/api"
import { toGrandmaOfMonth, toSeasonBox } from "./mappers"
import type { SeasonBox } from "./types"

export function useBestSellers() {
  return useQuery({
    queryKey: ["home", "best-sellers"],
    queryFn: async ({ signal }) => {
      const { data } = await listProducts({ sort: "most_ordered", limit: 4 }, signal)
      return data.slice(0, 4).map(toProductCard)
    },
  })
}

export function useHomeGrandmas() {
  return useQuery({
    queryKey: ["home", "grandmas"],
    queryFn: async ({ signal }) => (await listGrandmas({ limit: 4 }, signal)).data.slice(0, 4).map(toGrandmaCard),
  })
}

export function useGrandmaOfTheMonth() {
  return useQuery({
    queryKey: ["home", "grandma-of-month"],
    queryFn: async ({ signal }) => {
      const { data: [grandma] } = await listGrandmas({ is_grandma_of_month: true, limit: 1 }, signal)
      return grandma ? toGrandmaOfMonth(grandma) : null
    },
  })
}

export function useSeasonBoxes() {
  return useQuery({
    queryKey: ["home", "season-boxes"],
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
