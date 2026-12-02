/**
 * @hook useOrders
 * @feature orders
 * @purpose The orders table: URL state (filters, sort, page, limit) + its request, and prefetch of
 *          one order's details when a row gets attention.
 * @data ordersApi.list / ordersApi.details (GET /admin/orders, /admin/orders/{id}).
 * @rules No UI logic; no local filtering, sorting or paging (all server-side).
 * @uses useOrdersQueryParams, useListQuery, queryKeys
 * @used-by OrdersPage
 */
import { useQueryClient } from "@tanstack/react-query"
import { useCallback } from "react"

import { ordersApi } from "@/features/orders/api/orders.api"
import { ORDERS_DEFAULTS, useOrdersQueryParams } from "@/features/orders/hooks/useOrdersQueryParams"
import { useListQuery } from "@/shared/hooks/useListQuery"
import { QUERY_POLICY } from "@/shared/lib/query/query-config"
import { queryKeys } from "@/shared/lib/query/query-keys"

export function useOrders() {
  const url = useOrdersQueryParams()
  const list = useListQuery({
    params: url.query,
    defaults: ORDERS_DEFAULTS,
    key: queryKeys.orders.list,
    fetchPage: ordersApi.list,
    policy: QUERY_POLICY.list,
    correctPage: url.correctPage,
  })

  const client = useQueryClient()
  const prefetchDetails = useCallback(
    (orderId: string) =>
      void client.prefetchQuery({
        queryKey: queryKeys.orders.detail(orderId),
        queryFn: ({ signal }) => ordersApi.details(orderId, signal),
        ...QUERY_POLICY.orderDetail,
        retry: false,
      }),
    [client]
  )

  return { ...url, list, prefetchDetails }
}
