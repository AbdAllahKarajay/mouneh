/**
 * @hook useGrandmaOptions
 * @feature orders
 * @purpose Grandma list for the orders grandma filter (read-only lookup of Part A data,
 *          Swagger GET /admin/grandmas, first 100).
 * @data ordersApi.grandmaOptions through useApiQuery. Disabled when `enabled` is false
 *       (the admin lacks grandmas.view, so the Backend would answer 403).
 * @rules No UI logic.
 * @uses ordersApi, useApiQuery
 * @used-by OrdersFilters
 */
import { useCallback } from "react"

import { ordersApi } from "@/features/orders/api/orders.api"
import { useApiQuery } from "@/shared/hooks/useApiQuery"

export function useGrandmaOptions(enabled: boolean) {
  const fetcher = useCallback((signal: AbortSignal) => ordersApi.grandmaOptions(signal), [])
  return useApiQuery(enabled ? "orders:grandma-options" : null, fetcher)
}
