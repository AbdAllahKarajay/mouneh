/**
 * @service referenceData + useCategories, useSeasons, useGrandmaOptions
 * @feature shared
 * @purpose Rarely changing lookups used by more than one feature, loaded once and cached long:
 *          categories, seasons (Swagger: plain arrays) and the grandma options (first 100).
 * @data GET /admin/categories, /admin/seasons, /admin/grandmas (Part A data, read only).
 * @rules - One query per resource, so two screens never request the same lookup twice.
 *        - useGrandmaOptions(enabled): pass false without grandmas.view (the Backend answers 403).
 * @uses apiRequest, useApiQuery, queryKeys
 * @used-by features/taxonomy, features/boxes, features/orders
 */
import { useApiQuery } from "@/shared/hooks/useApiQuery"
import { apiRequest } from "@/shared/lib/api/api-client"
import { QUERY_POLICY } from "@/shared/lib/query/query-config"
import { queryKeys } from "@/shared/lib/query/query-keys"
import type { ApiSchema } from "@/shared/types/api"

export type Category = Pick<ApiSchema<"CategoryAdmin">, "id" | "name" | "status" | "allows_shipping">
export type Season = Pick<ApiSchema<"SeasonAdmin">, "id" | "name" | "start_date" | "end_date" | "status">
export type GrandmaOption = { id: string; name: string }

async function fetchCategories(signal: AbortSignal): Promise<Category[]> {
  const raw = await apiRequest<ApiSchema<"CategoryAdmin">[]>({ method: "GET", url: "/admin/categories", signal })
  return raw.map(({ id, name, status, allows_shipping }) => ({ id, name, status, allows_shipping }))
}

async function fetchSeasons(signal: AbortSignal): Promise<Season[]> {
  const raw = await apiRequest<ApiSchema<"SeasonAdmin">[]>({ method: "GET", url: "/admin/seasons", signal })
  return raw.map(({ id, name, start_date, end_date, status }) => ({ id, name, start_date, end_date, status }))
}

async function fetchGrandmaOptions(signal: AbortSignal): Promise<GrandmaOption[]> {
  const page = await apiRequest<ApiSchema<"GrandmaAdminPage">>({
    method: "GET",
    url: "/admin/grandmas",
    params: { page: 1, limit: 100 },
    signal,
  })
  return page.data.map(({ id, name }) => ({ id, name }))
}

export function useCategories() {
  return useApiQuery({ queryKey: queryKeys.categories(), queryFn: fetchCategories, policy: QUERY_POLICY.taxonomy })
}

export function useSeasons() {
  return useApiQuery({ queryKey: queryKeys.seasons(), queryFn: fetchSeasons, policy: QUERY_POLICY.taxonomy })
}

export function useGrandmaOptions(enabled: boolean) {
  return useApiQuery({
    queryKey: queryKeys.grandmas.options(),
    queryFn: fetchGrandmaOptions,
    policy: QUERY_POLICY.grandmaOptions,
    enabled,
  })
}
