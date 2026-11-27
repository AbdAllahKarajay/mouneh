/**
 * @types order-enums
 * @feature shared (order display)
 * @purpose Order dimension and status values shared by every feature that displays orders
 *          (orders, dashboard-home, Part A reports — Contract 4).
 * @rules Values only (concept.md §10). Order business logic (status flow, actions) stays in
 *        features/orders. Owned by Part B: notify Part A before changing.
 * @used-by features/orders/types, order-display components, dashboard-home
 */
export const ORDER_TYPES = ["regular", "shipping", "event"] as const
export type OrderType = (typeof ORDER_TYPES)[number]

export const ORDER_STATUSES = [
  "pending",
  "awaiting_payment",
  "confirmed",
  "preparing",
  "ready",
  "out_for_delivery",
  "shipped",
  "in_transit",
  "delivered",
  "rejected",
  "cancelled",
] as const
export type OrderStatus = (typeof ORDER_STATUSES)[number]

export const PAYMENT_STATUSES = ["unpaid", "paid", "failed", "refunded"] as const
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number]
