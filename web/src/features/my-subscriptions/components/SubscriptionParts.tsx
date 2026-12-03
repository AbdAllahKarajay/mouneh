/**
 * @component SubscriptionBadge, DeliveryBadge, SubscriptionDates, SubscriptionProgress
 * @feature my-subscriptions
 * @purpose Pieces shared by the list cards and the details page: status pills, the dates strip and the progress row.
 * @rules Badges show their icon on the details page only (Figma). Progress = done / (done + remaining); the bar fills once on mount (none under prefers-reduced-motion).
 *        Next delivery = the first scheduled or preparing one.
 * @used-by MySubscriptionsPage, SubscriptionDetailsPage
 * @spec Figma «الحساب الشخصي(اشتراكاتي)»
 */
import { useEffect, useState } from "react"
import { Calendar, CalendarDays, CircleCheck, CircleX, Clock, Package, type LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { formatNumericDay } from "@/shared/lib/format"
import type { Subscription, SubscriptionDeliveryStatus, SubscriptionStatus } from "@/shared/types/api"
import { DELIVERY_LABELS, LIST_LABELS as L, STATUS_LABELS } from "../labels"

const pill = "inline-flex min-h-[27px] shrink-0 items-center rounded-full px-4 text-xs leading-none font-light"
const olive = "bg-brand-olive/18 text-brand-olive"
const burgundy = "bg-brand-burgundy/18 text-brand-burgundy"
const orange = "bg-(--b-notice) text-(--b-notice-text)"

const iconPill = "min-h-9 min-w-[116px] justify-center gap-2 text-sm font-normal"

const STATUS_ICONS: Record<SubscriptionStatus, LucideIcon> = {
  active: CircleCheck,
  completed: CircleCheck,
  pending_payment: Clock,
  cancelled: CircleX,
}

export function SubscriptionBadge({ status, withIcon }: { status: SubscriptionStatus; withIcon?: boolean }) {
  const Icon = STATUS_ICONS[status]
  return (
    <span className={cn(pill, status === "cancelled" ? burgundy : status === "pending_payment" ? orange : olive, withIcon && iconPill)}>
      {withIcon && <Icon className="size-[18px]" strokeWidth={1.7} aria-hidden="true" />}
      {STATUS_LABELS[status]}
    </span>
  )
}

const DELIVERY_ICONS: Record<SubscriptionDeliveryStatus, LucideIcon> = {
  scheduled: Calendar,
  preparing: Package,
  delivered: CircleCheck,
  cancelled: CircleX,
}

export function DeliveryBadge({ status }: { status: SubscriptionDeliveryStatus }) {
  const Icon = DELIVERY_ICONS[status]
  const tone = status === "delivered" ? olive : status === "cancelled" ? burgundy : status === "preparing" ? orange : "bg-brand-sand text-(--b-text-soft)"
  return (
    <span className={cn(pill, iconPill, "max-sm:min-h-[27px] max-sm:min-w-0 max-sm:px-2.5 max-sm:text-xs", tone)}>
      <Icon className="size-[18px] max-sm:hidden" strokeWidth={1.7} aria-hidden="true" />
      {DELIVERY_LABELS[status]}
    </span>
  )
}

function nextDelivery(subscription: Subscription | undefined): string | undefined {
  return subscription?.deliveries
    ?.filter((d) => d.status === "scheduled" || d.status === "preparing")
    .map((d) => d.delivery_date)
    .sort()[0]
}

export function SubscriptionDates({ subscription, details }: { subscription: Subscription; details: Subscription | undefined }) {
  const next = nextDelivery(details)
  const cells = [
    { label: L.start, value: subscription.start_date },
    { label: L.end, value: subscription.end_date },
    { label: L.next, value: next },
  ]
  return (
    <dl className="grid min-w-0 flex-1 grid-cols-1 gap-y-4 rounded-[14px] border border-(--b-stroke)/70 bg-brand-sand/35 py-4 sm:grid-cols-3">
      {cells.map(({ label, value }) => (
        <div key={label} className="flex flex-col items-center justify-center gap-2 px-2 text-center not-first:sm:border-s not-first:sm:border-(--b-stroke)">
          <dt className="flex items-center gap-2 text-xs leading-none font-light text-(--b-text-subtle)">
            <CalendarDays className="size-[18px] text-brand-burgundy" strokeWidth={1.7} aria-hidden="true" />
            {label}
          </dt>
          <dd className="text-lg leading-none font-normal">{value ? formatNumericDay(value) : L.none}</dd>
        </div>
      ))}
    </dl>
  )
}

export function SubscriptionProgress({ subscription }: { subscription: Subscription }) {
  const done = subscription.deliveries_done ?? 0
  const remaining = subscription.deliveries_remaining ?? Math.max(0, subscription.plan.deliveries_count - done)
  const total = done + remaining
  const percent = total ? Math.round((done / total) * 100) : 0
  const [width, setWidth] = useState(0)
  useEffect(() => {
    const frame = requestAnimationFrame(() => setWidth(percent))
    return () => cancelAnimationFrame(frame)
  }, [percent])

  return (
    <div className="grid min-w-0 flex-1 grid-cols-2 items-center gap-y-4 sm:grid-cols-[minmax(0,1.5fr)_1fr_1fr]">
      <div className="px-4 max-sm:col-span-2">
        <p className="text-xs leading-none font-light text-(--b-text-subtle)">{L.progress}</p>
        <div className="mt-3 flex items-center gap-2.5">
          <div
            role="progressbar"
            aria-label={L.progress}
            aria-valuenow={percent}
            aria-valuemin={0}
            aria-valuemax={100}
            className="h-2.5 flex-1 overflow-hidden rounded-full bg-brand-sand"
          >
            <div
              style={{ width: `${width}%` }}
              className="h-full rounded-full bg-brand-olive transition-[width] duration-1000 ease-out motion-reduce:transition-none"
            />
          </div>
          <span className="text-base leading-none font-normal text-brand-olive">{percent}%</span>
        </div>
      </div>
      <Count label={L.done} value={done} />
      <Count label={L.remaining} value={remaining} />
    </div>
  )
}

function Count({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex min-h-[54px] flex-col items-center justify-center gap-2.5 px-2 text-center last:border-s last:border-(--b-stroke) sm:border-s sm:border-(--b-stroke)">
      <span className="text-xs leading-tight font-light text-(--b-text-subtle)">{label}</span>
      <span className="text-lg leading-none font-normal">{value}</span>
    </div>
  )
}
