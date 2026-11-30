import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { isAxiosError } from "axios"
import { http } from "@/api/client"
import type { components } from "@/api/schema"
import { CATEGORY_IDS } from "@/features/products/api"
import { toCardData } from "@/features/products/mappers"
import type { ProductCategory } from "@/features/products/types"
import { toGrandmaDetail } from "./mappers"

type ApiGrandmaDetail = components["schemas"]["GrandmaDetail"]
type ProductPage = components["schemas"]["ProductPage"]

export const isNotFound = (error: unknown) =>
  isAxiosError(error) && error.response?.status === 404

export function useGrandma(id: string) {
  return useQuery({
    queryKey: ["grandma", id],
    queryFn: async () => {
      const { data } = await http.get<ApiGrandmaDetail>(`/grandmas/${id}`)
      return toGrandmaDetail(data)
    },
    retry: (count, error) => !isNotFound(error) && count < 2,
  })
}

export function useGrandmaProducts(
  grandmaId: string,
  category: ProductCategory,
  query: string
) {
  const params = {
    grandma_id: grandmaId,
    category_id: CATEGORY_IDS[category],
    q: query.trim() || undefined,
    limit: 100,
  }

  return useQuery({
    queryKey: ["grandma-products", params],
    queryFn: async () => {
      const { data } = await http.get<ProductPage>("/products", { params })
      return data.data.map(toCardData)
    },
    placeholderData: keepPreviousData,
  })
}