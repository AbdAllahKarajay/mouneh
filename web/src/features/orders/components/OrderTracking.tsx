/**
 * @component OrderTracking
 * @feature orders
 * @purpose «تتبع طلبك»: animated six-step progress and the status message with a small moving scene.
 * @rules - Done = olive check, current = burgundy with pulse and a status-specific motion, next = outlined.
 *        - A new status (refetch every 30 s) extends the line and moves the pulse without a reload.
 *        - Times under reached steps come from order.timeline. Cancelled: the first step becomes «ملغى» (Figma).
 *        - Shipping: out_for_delivery is «سُلّم لشركة الشحن»; Figma puts that text on the last step (ط4).
 *        - Horizontal from sm, vertical on phones. Still under prefers-reduced-motion (tracking.css).
 * @used-by OrderDetailsPage
 * @spec concept §10.2 · Figma «تتبع طلبك»
 */
import "./tracking.css"
import type { CSSProperties } from "react"
import { Check, ChefHat, CircleCheck, Clock, Package, PartyPopper, Plane, Truck, X, type LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { dayOf, formatNumericDay, timeOf } from "@/shared/lib/format"
import type { Order, OrderStatus } from "@/shared/types/api"
import { DETAILS_LABELS as L, statusLabel, statusMessage } from "../labels"
import { SectionTitle } from "./SectionTitle"

const FLOW: OrderStatus[] = ["pending", "confirmed", "preparing", "ready", "out_for_delivery", "delivered"]

const ICONS: Record<OrderStatus, { icon: LucideIcon; motion: string }> = {
  pending: { icon: Clock, motion: "anim-clock" },
  confirmed: { icon: CircleCheck, motion: "anim-beat" },
  preparing: { icon: ChefHat, motion: "anim-cook" },
  ready: { icon: Package, motion: "anim-hop" },
  out_for_delivery: { icon: Truck, motion: "anim-drive" },
  delivered: { icon: CircleCheck, motion: "anim-beat" },
  cancelled: { icon: X, motion: "anim-shake" },
}

const index = (i: number) => ({ "--i": i }) as CSSProperties

export function OrderTracking({ order }: { order: Order }) {
  const cancelled = order.status === "cancelled"
  const current = cancelled ? 0 : FLOW.indexOf(order.status)
  const finished = order.status === "delivered"
  const message = statusMessage(order.status, order.order_type)

  return (
    <section aria-labelledby="track-title" className="rounded-[20px] border border-(--b-stroke) bg-brand-cream p-4 sm:px-[19px] sm:py-5">
      <SectionTitle id="track-title" icon={order.order_type === "shipping" ? Plane : Truck} large>
        {L.track}
      </SectionTitle>

      <ol className="mt-6 flex flex-col sm:flex-row">
        {FLOW.map((step, i) => {
          const isCancelledStep = cancelled && i === 0
          const status = isCancelledStep ? "cancelled" : step
          const done = !cancelled && (i < current || (finished && i === current))
          const active = isCancelledStep || (!cancelled && !finished && i === current)
          const { icon, motion } = ICONS[status]
          const Icon = done ? Check : icon
          const at = cancelled && !isCancelledStep ? undefined : order.timeline.findLast((entry) => entry.status === status)?.changed_at
          return (
            <li key={step} aria-current={active ? "step" : undefined} className="relative flex flex-1 gap-4 pb-6 last:pb-0 sm:flex-col sm:items-center sm:gap-3 sm:pb-0">
              {i > 0 && (
                <span aria-hidden="true" className="absolute -start-1/2 top-[21px] h-0.5 w-full bg-(--b-stroke) max-sm:hidden">
                  {!cancelled && i <= current && <span style={index(i)} className="track-fill block size-full bg-brand-olive" />}
                </span>
              )}
              {i < FLOW.length - 1 && (
                <>
                  <span aria-hidden="true" className="absolute start-[21px] top-11 bottom-0 w-0.5 bg-(--b-stroke) sm:hidden" />
                  {!cancelled && i < current && (
                    <span aria-hidden="true" style={index(i + 1)} className="track-fill-y absolute start-[21px] top-11 bottom-0 w-0.5 bg-brand-olive sm:hidden" />
                  )}
                </>
              )}
              <span
                key={`${status}-${done}-${active}`}
                style={index(i)}
                className={cn(
                  "relative z-10 grid size-11 shrink-0 place-items-center rounded-full",
                  done && "track-pop bg-brand-olive text-brand-cream",
                  active && "track-pop bg-brand-burgundy text-brand-cream",
                  !done && !active && "border border-(--b-stroke) bg-brand-cream text-(--b-text-subtle)",
                )}
              >
                {active && !isCancelledStep && <span aria-hidden="true" style={index(i)} className="track-pulse absolute inset-0" />}
                <Icon className={cn("size-6", active && motion)} strokeWidth={1.6} aria-hidden="true" />
              </span>
              <div className="min-w-0 max-sm:pt-1.5 sm:px-1 sm:text-center">
                <p
                  className={cn(
                    "text-sm leading-tight",
                    active ? "font-normal text-brand-burgundy" : done ? "font-normal text-brand-olive" : "font-light text-(--b-text-subtle)",
                  )}
                >
                  {statusLabel(status, order.order_type)}
                </p>
                {at && (done || active) && (
                  <p className="mt-1.5 text-xs leading-tight font-light text-(--b-text-subtle)">
                    {formatNumericDay(dayOf(at))} · {timeOf(at)}
                  </p>
                )}
              </div>
            </li>
          )
        })}
      </ol>

      <div
        key={order.status}
        role="status"
        style={index(current)}
        className="track-message mt-5 flex min-h-[72px] items-center justify-between gap-4 overflow-hidden rounded-[12px] bg-brand-sand px-[18px] py-3"
      >
        <div className="min-w-0">
          <p className="text-lg leading-tight font-normal text-brand-burgundy">{message.title}</p>
          <p className="mt-2 text-sm leading-snug font-light text-(--b-text-subtle)">{message.text}</p>
        </div>
        <Scene order={order} />
      </div>
    </section>
  )
}

const s = (n: number) => ({ "--s": n }) as CSSProperties

/** Small moving picture of what is happening now. */
function Scene({ order }: { order: Order }) {
  const box = "relative grid h-14 w-24 shrink-0 place-items-center text-brand-burgundy max-[400px]:hidden sm:w-36"
  switch (order.status) {
    case "pending":
      return (
        <span aria-hidden="true" className={box}>
          <Clock className="anim-clock size-9" strokeWidth={1.5} />
        </span>
      )
    case "confirmed":
      return (
        <span aria-hidden="true" className={box}>
          <CircleCheck className="anim-beat size-9 text-brand-olive" strokeWidth={1.5} />
        </span>
      )
    case "preparing":
      return (
        <span aria-hidden="true" className={box}>
          {[0, 1, 2].map((n) => (
            <span
              key={n}
              style={{ ...s(n), insetInlineStart: `calc(50% + ${(n - 1) * 12}px)` }}
              className="scene-steam absolute top-1 h-4 w-1 rounded-full bg-brand-orange"
            />
          ))}
          <Pot />
        </span>
      )
    case "ready":
      return (
        <span aria-hidden="true" className={box}>
          <Package className="anim-hop size-9" strokeWidth={1.5} />
        </span>
      )
    case "out_for_delivery": {
      const Icon = order.order_type === "shipping" ? Plane : Truck
      return (
        <span aria-hidden="true" className={box}>
          <Icon className={cn("size-9", order.order_type === "shipping" ? "anim-fly" : "anim-drive -scale-x-100")} strokeWidth={1.5} />
          <span className="scene-road absolute inset-x-0 bottom-1 h-0.5" />
        </span>
      )
    }
    case "delivered":
      return (
        <span aria-hidden="true" className={box}>
          {Array.from({ length: 8 }, (_, n) => (
            <span
              key={n}
              style={s(n)}
              className={cn("scene-spark absolute size-1.5 rounded-full", n % 2 ? "bg-brand-orange" : "bg-brand-olive")}
            />
          ))}
          <PartyPopper className="anim-beat size-9" strokeWidth={1.5} />
        </span>
      )
    default:
      return (
        <span aria-hidden="true" className={box}>
          <X className="anim-shake size-9" strokeWidth={1.5} />
        </span>
      )
  }
}

function Pot() {
  return (
    <svg viewBox="0 0 48 32" className="anim-beat mt-5 h-8 w-12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 10h32v12a7 7 0 0 1-7 7H15a7 7 0 0 1-7-7V10Z" />
      <path d="M4 14H2m42 0h2M6 10h36M20 6h8" />
    </svg>
  )
}
