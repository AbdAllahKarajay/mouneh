/**
 * @module status-flow
 * @feature orders
 * @purpose Single source of the order status flows and of which admin actions are offered
 *          (IMPLEMENTATION_PLAN §8.6–§8.9, concept.md §10.2).
 * @rules - Lives in features/orders (not shared/) because it is Orders business logic;
 *          plan §5.1 forbids order logic in shared. Every orders view imports it from here.
 *        - The Backend is the source of truth: when it returns `available_actions`, those are
 *          used as-is. The flow below is only the fallback that mirrors the agreed contract.
 *        - Never offers: arbitrary status selection, awaiting_payment → confirmed (payment is
 *          confirmed by the Backend only), reject outside pending, cancel when !can_cancel.
 * @used-by OrderActionsBar
 */
import type { Order, OrderAction, OrderStatus, OrderType } from "@/features/orders/types/order.types"

/** Forward path of each order type (concept §10.2). */
export const ORDER_STATUS_FLOWS: Record<OrderType, readonly OrderStatus[]> = {
  regular: ["pending", "confirmed", "preparing", "ready", "out_for_delivery", "delivered"],
  event: ["pending", "awaiting_payment", "confirmed", "preparing", "ready", "out_for_delivery", "delivered"],
  shipping: ["pending", "awaiting_payment", "confirmed", "preparing", "shipped", "in_transit", "delivered"],
}

/** Statuses an admin may never set manually (Backend-driven or terminal). */
const NOT_MANUAL: ReadonlySet<OrderStatus> = new Set<OrderStatus>([
  "pending",
  "awaiting_payment",
  "confirmed", // reached via approve (regular) or payment (shipping / event)
  "rejected",
  "cancelled",
])

export function nextStatus(order: Pick<Order, "order_type" | "status">): OrderStatus | null {
  const flow = ORDER_STATUS_FLOWS[order.order_type]
  const index = flow.indexOf(order.status)
  if (index < 0 || index === flow.length - 1) return null
  return flow[index + 1] ?? null
}

/** Approve target per plan §8.7 (informational; the Backend decides). */
export function approveTarget(orderType: OrderType): OrderStatus {
  return orderType === "regular" ? "confirmed" : "awaiting_payment"
}

export type OrderActionOption =
  | { kind: "approve"; to: OrderStatus }
  | { kind: "reject" }
  | { kind: "advance"; to: OrderStatus }
  | { kind: "ship" }
  | { kind: "cancel"; allowed: boolean }

/** Actions to show for an order, from the Backend list when present, else from the flow. */
export function getOrderActions(order: Order): OrderActionOption[] {
  const fromBackend = order.available_actions
  const allows = (action: OrderAction) => (fromBackend ? fromBackend.includes(action) : true)
  const options: OrderActionOption[] = []

  if (order.status === "pending") {
    if (allows("approve")) options.push({ kind: "approve", to: approveTarget(order.order_type) })
    if (allows("reject")) options.push({ kind: "reject" })
  } else {
    const next = nextStatus(order)
    if (next && !NOT_MANUAL.has(next) && allows("update_status")) {
      options.push(next === "shipped" ? { kind: "ship" } : { kind: "advance", to: next })
    }
  }

  const isFinal = order.status === "delivered" || order.status === "rejected" || order.status === "cancelled"
  if (!isFinal) {
    // Shown even when not allowed, so the admin sees why (plan §8.9).
    options.push({ kind: "cancel", allowed: order.can_cancel && allows("cancel") })
  }
  return options
}
