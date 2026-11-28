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
 * @preview TODO: Replace with real API integration — while VITE_PREVIEW_DATA is on (dev only)
 *          the preview source in src/preview/ is used instead (src/preview/README.md).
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
import { ordersPreviewApi } from "@/preview/sources/orders.preview"
import { PREVIEW_DATA_ENABLED } from "@/preview/preview-mode"
import { apiRequest } from "@/shared/lib/api/api-client"

const ordersHttpApi = {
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

export type OrdersApi = typeof ordersHttpApi

// TODO: Replace with real API integration — the preview branch is dev-only (src/preview/).
export const ordersApi: OrdersApi = PREVIEW_DATA_ENABLED ? ordersPreviewApi : ordersHttpApi
