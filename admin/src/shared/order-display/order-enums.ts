/**
 * @types order-enums
 * @feature shared (order display)
 * @purpose Order dimension and status values shared by every feature that displays orders
 *          (orders, dashboard-home, customers, Part A reports — Contract C4).
 * @rules - Values are the Swagger enums (OrderType, OrderStatus, PaymentStatus,
 *          PaymentMethodType); `satisfies` breaks the build if the Swagger changes them.
 *        - Values only. Order business logic (status flow, actions) stays in features/orders.
 *          Owned by Part B: notify Part A before changing.
 * @uses shared/types/api
 * @used-by features/orders/types, order-display components, dashboard-home
 */
import type { ApiSchema } from "@/shared/types/api"

export const ORDER_TYPES = ["regular", "shipping", "event"] as const satisfies readonly ApiSchema<"OrderType">[]
export type OrderType = ApiSchema<"OrderType">

export const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "preparing",
  "ready",
  "out_for_delivery",
  "delivered",
  "cancelled",
] as const satisfies readonly ApiSchema<"OrderStatus">[]
export type OrderStatus = ApiSchema<"OrderStatus">

export const PAYMENT_STATUSES = ["unpaid", "paid", "refunded"] as const satisfies readonly ApiSchema<"PaymentStatus">[]
export type PaymentStatus = ApiSchema<"PaymentStatus">

export type PaymentMethodType = ApiSchema<"PaymentMethodType">
