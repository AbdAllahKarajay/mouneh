/**
 * @hook useOrderDetails
 * @feature orders
 * @purpose Loads one order's full details.
 * @data Uses ordersApi.details through useApiQuery.
 * @rules No UI logic. `undefined` id disables the request.
 * @uses ordersApi, useApiQuery
 * @used-by OrderDetailsPage
 */
import { useCallback } from "react"

import { ordersApi } from "@/features/orders/api/orders.api"
import { useApiQuery } from "@/shared/hooks/useApiQuery"

export function useOrderDetails(orderId: string | undefined) {
  const fetcher = useCallback(
    (signal: AbortSignal) => ordersApi.details(orderId ?? "", signal),
    [orderId]
  )
  return useApiQuery(orderId ? `order:${orderId}` : null, fetcher)
}
