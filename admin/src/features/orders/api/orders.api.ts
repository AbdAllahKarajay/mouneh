/**
 * @service ordersApi
 * @feature orders
 * @purpose Orders requests: unified list, details, admin actions (approve, reject, advance
 *          status, cancel, shipment, mark cash paid, delivery note, refund).
 * @data Swagger AdminOrderSummaryPage / AdminOrder, mapped to the orders models (order-mappers).
 * @rules - No UI logic. Every mutation returns the updated order from the Backend.
 *        - The Backend validates every transition (409) and every field (422); the UI never
 *          changes a status locally and never simulates payment.
 * @uses apiRequest, ORDERS_ENDPOINTS, order-mappers
 * @used-by useOrders, useOrderDetails, useOrderActions
 */
import { toOrderDetails, toOrderListItem } from "@/features/orders/api/order-mappers"
import { ORDERS_ENDPOINTS as E } from "@/features/orders/api/orders.endpoints"
import type {
  AdminOrderUpdateRequest,
  CancelOrderRequest,
  OrdersQuery,
  RawOrder,
  RawOrderSummaryPage,
  RawRefund,
  RefundRequest,
  RejectOrderRequest,
  ShipmentRequest,
  UpdateOrderStatusRequest,
} from "@/features/orders/types/order-api.types"
import type { OrderDetails, OrderListItem } from "@/features/orders/types/order.types"
import { apiRequest } from "@/shared/lib/api/api-client"
import type { PaginatedResponse } from "@/shared/types/pagination"

/** Raw HTTP transport (Swagger shapes). */
const transport = {
  list: (query: OrdersQuery, signal?: AbortSignal) =>
    apiRequest<RawOrderSummaryPage>({ method: "GET", url: E.list, params: query, signal }),
  details: (orderId: string, signal?: AbortSignal) =>
    apiRequest<RawOrder>({ method: "GET", url: E.details(orderId), signal }),
  approve: (orderId: string) => apiRequest<RawOrder>({ method: "POST", url: E.approve(orderId) }),
  reject: (orderId: string, body: RejectOrderRequest) =>
    apiRequest<RawOrder>({ method: "POST", url: E.reject(orderId), data: body }),
  updateStatus: (orderId: string, body: UpdateOrderStatusRequest) =>
    apiRequest<RawOrder>({ method: "POST", url: E.status(orderId), data: body }),
  cancel: (orderId: string, body: CancelOrderRequest) =>
    apiRequest<RawOrder>({ method: "POST", url: E.cancel(orderId), data: body }),
  shipment: (orderId: string, body: ShipmentRequest) =>
    apiRequest<RawOrder>({ method: "PUT", url: E.shipment(orderId), data: body }),
  update: (orderId: string, body: AdminOrderUpdateRequest) =>
    apiRequest<RawOrder>({ method: "PATCH", url: E.details(orderId), data: body }),
  refund: (orderId: string, body: RefundRequest) =>
    apiRequest<RawRefund>({ method: "POST", url: E.refunds(orderId), data: body }),
}

export const ordersApi = {
  async list(query: OrdersQuery, signal?: AbortSignal): Promise<PaginatedResponse<OrderListItem>> {
    const page = await transport.list(query, signal)
    return { data: page.data.map(toOrderListItem), meta: page.meta }
  },
  async details(orderId: string, signal?: AbortSignal): Promise<OrderDetails> {
    return toOrderDetails(await transport.details(orderId, signal))
  },
  async approve(orderId: string) {
    return toOrderDetails(await transport.approve(orderId))
  },
  async reject(orderId: string, body: RejectOrderRequest) {
    return toOrderDetails(await transport.reject(orderId, body))
  },
  async updateStatus(orderId: string, body: UpdateOrderStatusRequest) {
    return toOrderDetails(await transport.updateStatus(orderId, body))
  },
  async cancel(orderId: string, body: CancelOrderRequest) {
    return toOrderDetails(await transport.cancel(orderId, body))
  },
  async shipment(orderId: string, body: ShipmentRequest) {
    return toOrderDetails(await transport.shipment(orderId, body))
  },
  async update(orderId: string, body: AdminOrderUpdateRequest) {
    return toOrderDetails(await transport.update(orderId, body))
  },
  async refund(orderId: string, body: RefundRequest) {
    await transport.refund(orderId, body)
  },
}
