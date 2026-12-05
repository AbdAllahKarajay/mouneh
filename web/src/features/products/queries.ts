import { infiniteQueryOptions, queryOptions } from "@tanstack/react-query"
import { request, type Query } from "@/api/contract"
import { QUERY_POLICY, queryKeys } from "@/shared/api"
import { nextPage } from "@/shared/api/pagination"

export function listProducts(params: Query<"listProducts">, signal?: AbortSignal) {
  return request<"listProducts">("get", "/products", { params, signal })
}

export function getProduct(id: string, signal?: AbortSignal) {
  return request<"getProduct">("get", `/products/${encodeURIComponent(id)}`, { signal })
}

export const productOptions = (id: string) => queryOptions({
  ...QUERY_POLICY.product,
  queryKey: queryKeys.product(id),
  enabled: Boolean(id),
  queryFn: ({ signal }) => getProduct(id, signal),
})

export function productListOptions(params: Omit<Query<"listProducts">, "page">, enabled?: boolean) {
  return infiniteQueryOptions({
    ...QUERY_POLICY.catalog,
    queryKey: enabled === false ? queryKeys.pausedProducts : queryKeys.productList(params),
    initialPageParam: 1,
    queryFn: ({ pageParam, signal }) => listProducts({ ...params, page: pageParam }, signal),
    getNextPageParam: nextPage,
    enabled,
  })
}

export function productPageOptions(params: Query<"listProducts">) {
  const query = { ...params, page: params.page ?? 1, limit: params.limit ?? 20 }
  return queryOptions({
    ...QUERY_POLICY.catalog,
    queryKey: queryKeys.productPage(query),
    queryFn: ({ signal }) => listProducts(query, signal),
  })
}
