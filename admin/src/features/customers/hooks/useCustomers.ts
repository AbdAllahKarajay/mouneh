/**
 * @hook useCustomers
 * @feature customers
 * @purpose Customers list: search `q` (name or phone), page and limit in the URL, its request, and
 *          prefetch of one profile when a row gets attention.
 * @data customersApi.list / customersApi.profile (server-side search and paging).
 * @rules No UI logic. Typing changes the URL once, after 400 ms.
 * @uses useListParams, useSearchInput, useListQuery, queryKeys
 * @used-by CustomersPage
 */
import { useQueryClient } from "@tanstack/react-query"
import { useCallback } from "react"

import { customersApi } from "@/features/customers/api/customers.api"
import { DEFAULT_LIMIT, useListParams, type ListSpec } from "@/shared/hooks/useListParams"
import { useListQuery } from "@/shared/hooks/useListQuery"
import { useSearchInput } from "@/shared/hooks/useSearchInput"
import { QUERY_POLICY } from "@/shared/lib/query/query-config"
import { queryKeys } from "@/shared/lib/query/query-keys"
import { parseText } from "@/shared/lib/url/param-parsers"

type Filters = { q?: string }
const SPEC: ListSpec<Filters> = { filters: { q: { param: "q", parse: parseText } } }
const DEFAULTS = { page: 1, limit: DEFAULT_LIMIT }

export function useCustomers() {
  const { query, updateFilters, setPage, correctPage, setLimit, hasFilters } = useListParams(SPEC)
  const search = useSearchInput(query.q ?? "", (q) => updateFilters({ q: q || undefined }))
  const list = useListQuery({
    params: query,
    defaults: DEFAULTS,
    key: queryKeys.customers.list,
    fetchPage: customersApi.list,
    policy: QUERY_POLICY.list,
    correctPage,
  })

  const client = useQueryClient()
  const prefetchProfile = useCallback(
    (customerId: string) =>
      void client.prefetchQuery({
        queryKey: queryKeys.customers.detail(customerId),
        queryFn: ({ signal }) => customersApi.profile(customerId, signal),
        ...QUERY_POLICY.detail,
        retry: false,
      }),
    [client]
  )

  return { ...list, query, search, setPage, setLimit, hasSearch: hasFilters, prefetchProfile }
}
