/**
 * @hook useOrders
 * @feature orders
 * @purpose Unified orders list data and query state for a given OrdersQuery.
 * @data Uses ordersApi.list through useApiQuery.
 * @rules No UI logic; no local filtering, sorting or paging (all server-side).
 * @uses ordersApi, useApiQuery
 * @used-by OrdersPage (and filtered views in ADM-22)
 */
import { useCallback } from "react"

import { ordersApi } from "@/features/orders/api/orders.api"
import type { OrdersQuery } from "@/features/orders/types/order-api.types"
import { useApiQuery } from "@/shared/hooks/useApiQuery"

export function useOrders(query: OrdersQuery) {
  const key = JSON.stringify(query)
  const fetcher = useCallback(
    (signal: AbortSignal) => ordersApi.list(JSON.parse(key) as OrdersQuery, signal),
    [key]
  )
  return useApiQuery(key, fetcher)
}
