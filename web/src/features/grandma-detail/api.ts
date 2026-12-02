import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { isAxiosError } from "axios"
import { http } from "@/api/client"
import type { operations } from "@/api/schema"
import { CATEGORY_IDS } from "@/features/products/api"
import { toCardData } from "@/features/products/mappers"
import type { ProductCategory } from "@/features/products/types"
import { toGrandmaDetail } from "./mappers"

type ApiGrandmaDetail = operations["getGrandma"]["responses"][200]["content"]["application/json"]
type ListProducts = operations["listProducts"]
type ProductPage = ListProducts["responses"][200]["content"]["application/json"]

export const isNotFound = (error: unknown) =>
  isAxiosError(error) && error.response?.status === 404

export function useGrandma(id: string) {
  return useQuery({
    queryKey: ["grandma", id],
    queryFn: async ({ signal }) => {
      const { data } = await http.get<ApiGrandmaDetail>(`/grandmas/${encodeURIComponent(id)}`, { signal })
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
    q: Array.from(query.trim()).slice(0, 100).join("") || undefined,
    limit: 100,
  } satisfies ListProducts["parameters"]["query"]

  return useQuery({
    queryKey: ["grandma-products", params],
    queryFn: async ({ signal }) => {
      const { data } = await http.get<ProductPage>("/products", { params, signal })
      return data.data.map(toCardData)
    },
    placeholderData: keepPreviousData,
  })
}
