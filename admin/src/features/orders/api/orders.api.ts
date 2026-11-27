/**
 * @service ordersApi
 * @feature orders
 * @purpose Orders requests: unified list, details and admin actions
 *          (approve, reject, update status, ship, cancel).
 * @data Uses Order API contracts (PROPOSED, docs/api-contracts/orders.md).
 * @rules - No UI logic. Every mutation returns the updated order from the Backend.
 *        - The Backend validates every transition (409 when not allowed); the UI never
 *          changes a status locally and never simulates payment.
 * @uses apiRequest, ORDERS_ENDPOINTS
 * @used-by useOrders, useOrderDetails, useOrderActions
 */
import { ORDERS_ENDPOINTS as E } from "@/features/orders/api/orders.endpoints"
import type {
  CancelOrderRequest,
  OrderDetailsResponse,
  OrderMutationResponse,
  OrdersListResponse,
  OrdersQuery,
  RejectOrderRequest,
  ShipOrderRequest,
  UpdateOrderStatusRequest,
} from "@/features/orders/types/order-api.types"
import { apiRequest } from "@/shared/lib/api/api-client"

export const ordersApi = {
  list(query: OrdersQuery, signal?: AbortSignal) {
    return apiRequest<OrdersListResponse>({ method: "GET", url: E.list, params: query, signal })
  },

  details(orderId: string, signal?: AbortSignal) {
    return apiRequest<OrderDetailsResponse>({ method: "GET", url: E.details(orderId), signal })
  },

  approve(orderId: string) {
    return apiRequest<OrderMutationResponse>({ method: "POST", url: E.approve(orderId) })
  },

  reject(orderId: string, body: RejectOrderRequest) {
    return apiRequest<OrderMutationResponse>({ method: "POST", url: E.reject(orderId), data: body })
  },

  updateStatus(orderId: string, body: UpdateOrderStatusRequest) {
    return apiRequest<OrderMutationResponse>({ method: "POST", url: E.status(orderId), data: body })
  },

  ship(orderId: string, body: ShipOrderRequest) {
    return apiRequest<OrderMutationResponse>({ method: "POST", url: E.ship(orderId), data: body })
  },

  cancel(orderId: string, body: CancelOrderRequest) {
    return apiRequest<OrderMutationResponse>({ method: "POST", url: E.cancel(orderId), data: body })
  },
}
