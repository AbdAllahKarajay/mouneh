import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { request, type Query, type Schemas } from "@/api/contract"
import { queryKeys } from "@/shared/api"
import { toCardData } from "./mappers"
import type { FiltersState, ProductAvailability } from "./types"

export function listProducts(params: Query<"listProducts">, signal?: AbortSignal) {
  return request<"listProducts">("get", "/products", { params, signal })
}

export function getProduct(id: string, signal?: AbortSignal) {
  return request<"getProduct">("get", `/products/${encodeURIComponent(id)}`, { signal })
}

export function useCatalogProduct(id: string) {
  return useQuery({
    queryKey: queryKeys.product(id),
    enabled: Boolean(id),
    queryFn: ({ signal }) => getProduct(id, signal),
  })
}

export async function listAllProducts(params: Query<"listProducts">, signal?: AbortSignal) {
  const products: Schemas["Product"][] = []
  for (let page = 1; ; page++) {
    const { data, meta } = await listProducts({ ...params, page, limit: 100 }, signal)
    products.push(...data)
    if (page >= meta.total_pages) return products
  }
}

const toApiAvailability = (a: ProductAvailability): "available" | "unavailable" | "made_to_order" =>
  a === "preorder" ? "made_to_order" : a

export function useProducts(filters: FiltersState, query: string, options: { enabled: boolean; isBox?: boolean; channel?: Schemas["OrderType"] }) {
  const params = {
    q: Array.from(query.trim()).slice(0, 100).join("") || undefined,
    category_id: filters.category === "all" ? undefined : filters.category,
    grandma_id: filters.grandmaId === "all" ? undefined : filters.grandmaId,
    season_id: filters.seasonId === "all" ? undefined : filters.seasonId,
    is_box: options.isBox,
    channel: options.channel,
    sort: filters.sort,
    availability:
      filters.availability.length === 1
        ? toApiAvailability(filters.availability[0])
        : undefined,
    limit: 100,
  }

  return useQuery({
    queryKey: ["products", params, filters.availability],
    enabled: options.enabled,
    queryFn: async ({ signal }) => {
      const data = await listAllProducts(params, signal)
      return data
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
