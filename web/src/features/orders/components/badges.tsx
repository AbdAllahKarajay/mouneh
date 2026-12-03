/**
 * @component StatusBadge, PaymentBadge
 * @feature orders
 * @purpose Colored pills of the order status and the payment status.
 * @rules delivered/paid/refunded-ok = olive, cancelled = burgundy tint, in progress/unpaid = orange.
 * @used-by OrdersPage, OrderDetailsPage
 * @spec Figma «طلباتي»، «تفاصيل طلبي»
 */
import { cn } from "@/lib/utils"
import type { OrderStatus, OrderType, PaymentStatus } from "@/shared/types/api"
import { PAYMENT_STATUS_LABELS, statusLabel } from "../labels"

const pill = "inline-flex min-h-6 items-center rounded-full px-3 py-1 text-xs leading-tight font-light"

export function StatusBadge({ status, type, className }: { status: OrderStatus; type: OrderType; className?: string }) {
  return (
    <span
      className={cn(
        pill,
        status === "delivered"
          ? "bg-brand-olive/18 text-brand-olive"
          : status === "cancelled"
            ? "bg-brand-burgundy/15 text-brand-burgundy"
            : "bg-(--b-notice) text-(--b-notice-text)",
        className,
      )}
    >
      {statusLabel(status, type)}
    </span>
  )
}

export function PaymentBadge({ status }: { status: PaymentStatus }) {
  return (
    <span
      className={cn(
        pill,
        status === "paid" && "bg-brand-olive/18 text-brand-olive",
        status === "refunded" && "bg-brand-burgundy/15 text-brand-burgundy",
        status === "unpaid" && "bg-(--b-notice) text-(--b-notice-text)",
      )}
    >
      {PAYMENT_STATUS_LABELS[status]}
    </span>
  )
}
