/**
 * @component StatusBadge, PaymentBadge
 * @feature orders
 * @purpose Colored pills of the order status and the payment status.
 * @rules delivered/paid/refunded-ok = olive, cancelled = burgundy tint, in progress/unpaid = orange.
 *        Motion: a status that changes while on screen (30 s refetch, cancel, payment) pops once in its new color.
 * @used-by OrdersPage, OrderDetailsPage
 * @spec Figma «طلباتي»، «تفاصيل طلبي»
 */
import "@/shared/styles/motion.css"
import { cn } from "@/lib/utils"
import { useBump } from "@/shared/lib/useBump"
import type { OrderStatus, OrderType, PaymentStatus } from "@/shared/types/api"
import { PAYMENT_STATUS_LABELS, statusLabel } from "../labels"

const pill = "inline-flex min-h-6 items-center rounded-full px-3 py-1 text-xs leading-tight font-light transition-colors duration-300"

export function StatusBadge({ status, type, className }: { status: OrderStatus; type: OrderType; className?: string }) {
  const changed = useBump(status)
  return (
    <span
      key={changed}
      className={cn(
        pill,
        changed > 0 && "m-pop",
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
  const changed = useBump(status)
  return (
    <span
      key={changed}
      className={cn(
        pill,
        changed > 0 && "m-pop",
        status === "paid" && "bg-brand-olive/18 text-brand-olive",
        status === "refunded" && "bg-brand-burgundy/15 text-brand-burgundy",
        status === "unpaid" && "bg-(--b-notice) text-(--b-notice-text)",
      )}
    >
      {PAYMENT_STATUS_LABELS[status]}
    </span>
  )
}
