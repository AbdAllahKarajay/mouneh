import { useQuery } from "@tanstack/react-query"
import { http } from "@/api/client"
import type { components } from "@/api/schema"
import { listGrandmas } from "@/features/grandmas/api"
import { toCardData as toGrandmaCard } from "@/features/grandmas/mappers"
import { toCardData as toProductCard } from "@/features/products/mappers"
import { toGrandmaOfMonth, toSeasonBox } from "./mappers"

type ProductPage = components["schemas"]["ProductPage"]

export function useBestSellers() {
  return useQuery({
    queryKey: ["home", "best-sellers"],
    queryFn: async () => {
      const { data } = await http.get<ProductPage>("/products", {
        params: { sort: "most_ordered", limit: 4 },
      })
      return data.data.map(toProductCard)
    },
  })
}

export function useHomeGrandmas() {
  return useQuery({
    queryKey: ["home", "grandmas"],
    queryFn: async ({ signal }) => (await listGrandmas({ limit: 4 }, signal)).data.map(toGrandmaCard),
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
    queryFn: async () => {
      const { data } = await http.get<ProductPage>("/products", {
        params: { is_box: true, limit: 4 },
      })
      return data.data.map(toSeasonBox)
    },
  })
}
