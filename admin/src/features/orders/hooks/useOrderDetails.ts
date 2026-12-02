/**
 * @hook useOrderDetails
 * @feature orders
 * @purpose Loads one order's full details.
 * @data ordersApi.details (GET /admin/orders/{id}).
 * @rules No UI logic. `undefined` id disables the request.
 * @uses useApiQuery, queryKeys, QUERY_POLICY
 * @used-by OrderDetailsPage
 */
import { ordersApi } from "@/features/orders/api/orders.api"
import { useApiQuery } from "@/shared/hooks/useApiQuery"
import { QUERY_POLICY } from "@/shared/lib/query/query-config"
import { queryKeys } from "@/shared/lib/query/query-keys"

export function useOrderDetails(orderId: string | undefined) {
  return useApiQuery({
    queryKey: queryKeys.orders.detail(orderId ?? ""),
    queryFn: (signal) => ordersApi.details(orderId ?? "", signal),
    policy: QUERY_POLICY.orderDetail,
    enabled: orderId !== undefined,
  })
}
