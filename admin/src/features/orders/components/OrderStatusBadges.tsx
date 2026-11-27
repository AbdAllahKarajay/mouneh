/**
 * @component OrderStatusBadge, PaymentStatusBadge
 * @feature orders
 * @purpose Map order / payment statuses to the shared StatusBadge (label + tone).
 * @props status
 * @rules Display only — the two statuses are independent and never merged.
 *        Never decides transitions (that is the Backend / status flow in ADM-20).
 * @uses StatusBadge, orders labels
 * @used-by OrdersPage columns, OrderDetailsPage
 */
import { orderStatusLabels, paymentStatusLabels } from "@/features/orders/labels"
import type { OrderStatus, PaymentStatus } from "@/features/orders/types/order.types"
import { StatusBadge, type StatusTone } from "@/shared/components/status-badge/StatusBadge"

const orderStatusTones: Record<OrderStatus, StatusTone> = {
  pending: "warning",
  awaiting_payment: "warning",
  confirmed: "info",
  preparing: "info",
  ready: "info",
  out_for_delivery: "info",
  shipped: "info",
  in_transit: "info",
  delivered: "success",
  rejected: "danger",
  cancelled: "neutral",
}

const paymentStatusTones: Record<PaymentStatus, StatusTone> = {
  unpaid: "neutral",
  paid: "success",
  failed: "danger",
  refunded: "info",
}

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return <StatusBadge label={orderStatusLabels[status] ?? status} tone={orderStatusTones[status] ?? "neutral"} />
}

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  return (
    <StatusBadge label={paymentStatusLabels[status] ?? status} tone={paymentStatusTones[status] ?? "neutral"} />
  )
}
