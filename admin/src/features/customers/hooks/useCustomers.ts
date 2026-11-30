/**
 * @hook useCustomers
 * @feature customers
 * @purpose Customers list state: search text (debounced, Swagger `q` = name or phone) and page.
 * @data customersApi.list through useApiQuery (server-side search and paging).
 * @rules No UI logic. Changing the search resets to page 1. Page size 20 (Swagger default).
 * @uses customersApi, useApiQuery, useDebouncedValue
 * @used-by CustomersPage
 */
import { useCallback, useState } from "react"

import { customersApi } from "@/features/customers/api/customers.api"
import type { CustomersQuery } from "@/features/customers/types/customer.types"
import { useApiQuery } from "@/shared/hooks/useApiQuery"
import { useDebouncedValue } from "@/shared/hooks/useDebouncedValue"

export const CUSTOMERS_PAGE_SIZE = 20

export function useCustomers() {
  const [page, setPage] = useState(1)
  const [search, setSearchText] = useState("")
  const q = useDebouncedValue(search.trim())

  const query: CustomersQuery = { page, limit: CUSTOMERS_PAGE_SIZE, ...(q ? { q } : {}) }
  const key = JSON.stringify(query)
  const fetcher = useCallback(
    (signal: AbortSignal) => customersApi.list(JSON.parse(key) as CustomersQuery, signal),
    [key]
  )
  const result = useApiQuery(`customers:${key}`, fetcher, { keepPreviousData: true })

  return {
    ...result,
    page,
    setPage,
    search,
    setSearch: (value: string) => {
      setSearchText(value)
      setPage(1)
    },
    hasSearch: Boolean(q),
  }
}
