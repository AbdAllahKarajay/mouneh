/**
 * @service ordersApi
 * @feature orders
 * @purpose Orders read requests: unified list and order details.
 * @data Uses OrdersQuery / OrdersListResponse / OrderDetailsResponse (PROPOSED contract).
 * @rules No UI logic. Mutations (approve, reject, status, cancel, ship) are added in ADM-20/23.
 * @uses apiRequest, ORDERS_ENDPOINTS
 * @used-by useOrders, useOrderDetails
 */
import { ORDERS_ENDPOINTS } from "@/features/orders/api/orders.endpoints"
import type {
  OrderDetailsResponse,
  OrdersListResponse,
  OrdersQuery,
} from "@/features/orders/types/order-api.types"
import { apiRequest } from "@/shared/lib/api/api-client"

export const ordersApi = {
  list(query: OrdersQuery, signal?: AbortSignal) {
    return apiRequest<OrdersListResponse>({
      method: "GET",
      url: ORDERS_ENDPOINTS.list,
      params: query,
      signal,
    })
  },

  details(orderId: string, signal?: AbortSignal) {
    return apiRequest<OrderDetailsResponse>({
      method: "GET",
      url: ORDERS_ENDPOINTS.details(orderId),
      signal,
    })
  },
}
