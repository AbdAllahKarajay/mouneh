import { queryOptions, useInfiniteQuery } from "@tanstack/react-query"
import { apiClient as http } from "@/shared/api/api-client"
import { request, type Query } from "@/api/contract"
import { QUERY_POLICY, queryKeys } from "@/shared/api"
import type { operations } from "@/shared/types/api/schema"
import { nextPage } from "@/shared/api/pagination"
import { usePageEnd } from "@/shared/lib/usePageEnd"
import { toCardData } from "./mappers"

type ListGrandmas = operations["listGrandmas"]
export type GrandmaPage = ListGrandmas["responses"][200]["content"]["application/json"]

export async function listGrandmas(params: ListGrandmas["parameters"]["query"], signal?: AbortSignal) {
  const { data } = await http.get<GrandmaPage>("/grandmas", { params, signal, authenticated: false })
  return data
}

export function getGrandmaResource(id: string, signal?: AbortSignal) {
  return request<"getGrandma">("get", `/grandmas/${encodeURIComponent(id)}`, { signal })
}

export const grandmaOptions = (id: string) => queryOptions({
  ...QUERY_POLICY.grandmas,
  queryKey: queryKeys.grandma(id),
  enabled: Boolean(id),
  queryFn: ({ signal }) => getGrandmaResource(id, signal),
})

export function grandmaPageOptions(params: Query<"listGrandmas">) {
  const query = { ...params, page: params.page ?? 1, limit: params.limit ?? 20 }
  return queryOptions({
    ...QUERY_POLICY.grandmas,
    queryKey: queryKeys.grandmaPage(query),
    queryFn: ({ signal }) => listGrandmas(query, signal),
  })
}

export function useGrandmas(term: string | null, complete = false) {
  const params = { q: term || undefined, limit: 40 }
  const query = useInfiniteQuery({
    ...QUERY_POLICY.grandmas,
    queryKey: term === null ? queryKeys.pausedGrandmas : queryKeys.grandmaList(params),
    enabled: term !== null,
    initialPageParam: 1,
    queryFn: ({ pageParam, signal }) => listGrandmas({ ...params, page: pageParam }, signal),
    getNextPageParam: nextPage,
    select: selectGrandmas,
  })
  const { pageEnd, retry } = usePageEnd(query, complete)

  const status: typeof query.status = complete && query.hasNextPage && !query.isError ? "pending" : query.status

  return {
    ...query,
    data: query.data?.items,
    total: query.data?.total,
    pageEnd,
    retry,
    status,
  }
}

function selectGrandmas({ pages }: { pages: GrandmaPage[] }) {
  return {
    items: pages.flatMap(({ data }) => data.map(toCardData)),
    total: pages[0]?.meta.total ?? 0,
  }
}
