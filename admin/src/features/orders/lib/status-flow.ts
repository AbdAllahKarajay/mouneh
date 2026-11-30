/**
 * @module status-flow
 * @feature orders
 * @purpose Single source of which admin actions are offered for an order, derived from its
 *          status, payment status, type and payment method (the Backend returns no action list).
 * @rules - One path for every order type (concept §16, Swagger POST /status):
 *          pending → confirmed → preparing → ready → out_for_delivery → delivered.
 *        - B7 (Farah, 2026-11-30: follow the Backend): a successful electronic payment moves the
 *          order to `confirmed/paid` automatically. So `approve` is offered only for `pending`
 *          cash-on-delivery orders; a `pending` electronic order is waiting for the customer's
 *          payment (`awaitingPayment`, informational). `reject`: any `pending` order.
 *        - cancel: `pending` or `confirmed` (Swagger admin cancel; §12 Q3).
 *        - shipment: shipping orders from `confirmed` until delivered.
 *        - mark cash paid: cash-on-delivery orders still `unpaid` (Swagger PATCH payment_status).
 *        - delivery note: local orders (not shipping), not cancelled.
 *        - refund: `cancelled` orders that are still `paid` (Swagger POST /refunds; §12 Q2).
 *        - The Backend is the final authority (409 on an invalid transition).
 *        - Lives in features/orders (order business logic is not shared).
 * @used-by OrderActionsBar
 */
import type { AdvanceStatus } from "@/features/orders/types/order-api.types"
import type { OrderDetails, OrderStatus } from "@/features/orders/types/order.types"

const NEXT_STATUS: Partial<Record<OrderStatus, AdvanceStatus>> = {
  confirmed: "preparing",
  preparing: "ready",
  ready: "out_for_delivery",
  out_for_delivery: "delivered",
}

const SHIPMENT_STATUSES: readonly OrderStatus[] = ["confirmed", "preparing", "ready", "out_for_delivery"]

export type OrderActionOption =
  | { kind: "approve" }
  | { kind: "reject" }
  | { kind: "advance"; to: AdvanceStatus }
  | { kind: "cancel" }
  | { kind: "shipment" }
  | { kind: "markPaid" }
  | { kind: "deliveryNote" }
  | { kind: "refund" }

export function nextStatus(status: OrderStatus): AdvanceStatus | null {
  return NEXT_STATUS[status] ?? null
}

/** A pending electronic order not paid yet: it confirms itself when the payment succeeds (B7). */
export function isAwaitingPayment(order: OrderDetails): boolean {
  return order.status === "pending" && order.payment_method_type === "electronic" && order.payment_status === "unpaid"
}

export function getOrderActions(order: OrderDetails): OrderActionOption[] {
  const options: OrderActionOption[] = []
  const isCancelled = order.status === "cancelled"

  if (order.status === "pending") {
    if (order.payment_method_type === "cash_on_delivery") options.push({ kind: "approve" })
    options.push({ kind: "reject" })
  }

  const next = nextStatus(order.status)
  if (next) options.push({ kind: "advance", to: next })

  if (order.order_type === "shipping" && SHIPMENT_STATUSES.includes(order.status)) {
    options.push({ kind: "shipment" })
  }

  if (!isCancelled && order.payment_method_type === "cash_on_delivery" && order.payment_status === "unpaid") {
    options.push({ kind: "markPaid" })
  }

  if (!isCancelled && order.order_type !== "shipping") options.push({ kind: "deliveryNote" })

  if (isCancelled && order.payment_status === "paid") options.push({ kind: "refund" })

  if (order.status === "pending" || order.status === "confirmed") options.push({ kind: "cancel" })

  return options
}
