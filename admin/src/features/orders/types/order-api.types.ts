/**
 * @types order-api
 * @feature orders
 * @purpose Raw Swagger shapes and request bodies for the orders endpoints.
 * @rules Raw shapes are used only by the API layer (orders.api.ts, order-mappers.ts, preview);
 *        components use the models in order.types.ts.
 * @spec swagger GET/PATCH /admin/orders*, POST approve|reject|status|cancel|refunds, PUT shipment
 * @used-by orders.api.ts, order-mappers.ts, useOrdersQueryParams, useOrderActions
 */
import type { ApiQuery, ApiSchema } from "@/shared/types/api"

export type RawOrderSummary = ApiSchema<"AdminOrderSummary">
export type RawOrderSummaryPage = ApiSchema<"AdminOrderSummaryPage">
export type RawOrder = ApiSchema<"AdminOrder">

/** GET /admin/orders query (Swagger), with page and limit always set by the UI. */
export type OrdersQuery = NonNullable<ApiQuery<"adminListOrders">> & { page: number; limit: number }
export type OrdersSort = NonNullable<OrdersQuery["sort"]>

export type RejectOrderRequest = ApiSchema<"RequiredReasonRequest">
export type CancelOrderRequest = ApiSchema<"RequiredReasonRequest">
export type UpdateOrderStatusRequest = ApiSchema<"OrderStatusUpdateRequest">
export type AdvanceStatus = UpdateOrderStatusRequest["status"]
export type ShipmentRequest = ApiSchema<"ShipmentInput">
export type AdminOrderUpdateRequest = ApiSchema<"AdminOrderUpdate">
export type RefundRequest = ApiSchema<"RefundInput">
export type RawRefund = ApiSchema<"Refund">

/** Grandma lookup for the grandma filter (Part A data, read-only). */
export type RawGrandmaPage = ApiSchema<"GrandmaAdminPage">
