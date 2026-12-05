import { useCallback } from "react"
import { useInfiniteQuery, useQuery, type InfiniteData } from "@tanstack/react-query"
import type { Query, Schemas } from "@/api/contract"
import { usePageEnd } from "@/shared/lib/usePageEnd"
import { toCardData } from "./mappers"
import { productListOptions, productOptions } from "./queries"
import type { FiltersState, ProductAvailability } from "./types"

export { getProduct, listProducts } from "./queries"

export function useCatalogProduct(id: string) {
  return useQuery(productOptions(id))
}

type Product = Schemas["Product"]
type ProductPage = Schemas["ProductPage"]

const selectProducts = ({ pages }: InfiniteData<ProductPage, number>) => ({
  items: pages.flatMap(({ data }) => data),
  total: pages[0]?.meta.total ?? 0,
})

export function useProductFeed<T>(
  params: Omit<Query<"listProducts">, "page" | "limit">,
  options: { enabled?: boolean; complete?: boolean; select: (products: Product[]) => T[] },
) {
  const { complete = false, enabled, select } = options
  const filter = { ...params, limit: complete ? 100 : 40 }
  const selectFeed = useCallback((data: InfiniteData<ProductPage, number>) => {
    const { items, total } = selectProducts(data)
    const displayed = select(items)
    return { items: displayed, total: complete ? displayed.length : total }
  }, [complete, select])
  const query = useInfiniteQuery({ ...productListOptions(filter, enabled), select: selectFeed })
  const { pageEnd, retry } = usePageEnd(query, complete)

  return {
    ...query,
    data: query.data?.items,
    pageEnd,
    retry,
    total: query.data?.total,
    isPending: query.isPending || (complete && query.hasNextPage && !query.isError),
  }
}

const toApiAvailability = (a: ProductAvailability): "available" | "unavailable" | "made_to_order" =>
  a === "preorder" ? "made_to_order" : a

export function useProducts(filters: FiltersState, query: string | null, options: { enabled: boolean; isBox?: boolean; channel?: Schemas["OrderType"] }) {
  const params = {
    q: query || undefined,
    category_id: filters.category === "all" ? undefined : filters.category,
    grandma_id: filters.grandmaId === "all" ? undefined : filters.grandmaId,
    season_id: filters.seasonId === "all" ? undefined : filters.seasonId,
    is_box: options.isBox,
    channel: options.channel,
    sort: filters.sort,
    availability: filters.availability.length === 1 ? toApiAvailability(filters.availability[0]) : undefined,
  }

  const { availability } = filters
  const select = useCallback((products: Product[]) => products.map(toCardData).filter(
    (product) => !availability.length || availability.includes(product.availability),
  ), [availability])

  return useProductFeed(params, {
    enabled: options.enabled && query !== null,
    // The endpoint supports one availability value. Preserve OR filtering across all results.
    complete: filters.availability.length > 1,
    select,
  })
}
