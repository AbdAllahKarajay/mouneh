/**
 * @module status-flow
 * @feature orders
 * @purpose Single source of which admin actions are offered for an order, derived from its
 *          status, payment status, type and payment method (the Backend returns no action list).
 * @rules - One path for every order type (concept §16, Swagger POST /status):
 *          pending → confirmed → preparing → ready → out_for_delivery → delivered.
 *        - approve / reject: from `pending` only. Shipping and event orders are approved only when
 *          `paid` (concept §16): the button is shown disabled with the reason otherwise.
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
  | { kind: "approve"; blockedByPayment: boolean }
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

export function getOrderActions(order: OrderDetails): OrderActionOption[] {
  const options: OrderActionOption[] = []
  const isCancelled = order.status === "cancelled"

  if (order.status === "pending") {
    const needsPayment = order.order_type !== "regular" && order.payment_status !== "paid"
    options.push({ kind: "approve", blockedByPayment: needsPayment }, { kind: "reject" })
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
