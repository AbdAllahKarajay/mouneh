/**
 * @component DeliveryDateCard
 * @feature cart
 * @purpose «موعد التسليم» ticket under the items of a scheduled cart.
 * @rules Shows the slot picked at checkout (cart.schedule); before that it says the slot is chosen at checkout.
 * @used-by CartPage
 * @spec concept.md §4–5 · Figma «السلة (شراء مجدول)»
 */
import type { CartSchedule } from "@/shared/cart"
import { dayNumber, formatPeriod, monthName, weekday } from "@/shared/lib/format"
import { CART_LABELS as L } from "../labels"
import { ScheduledBadge } from "./CartSummary"

export function DeliveryDateCard({ schedule }: { schedule: CartSchedule | undefined }) {
  return (
    <section
      aria-label={L.deliveryTitle}
      className="flex min-h-[140px] overflow-hidden rounded-[20px] border border-(--b-stroke) bg-brand-cream"
    >
      {schedule && (
        <div className="flex w-[110px] shrink-0 flex-col items-center justify-center gap-3 border-e-4 border-dotted border-brand-cream bg-brand-burgundy py-5 text-brand-cream sm:w-[150px]">
          <span className="text-lg leading-none font-light">{weekday(schedule.date)}</span>
          <span className="text-6xl leading-none font-normal">{dayNumber(schedule.date)}</span>
          <span className="text-lg leading-none font-light">{monthName(schedule.date)}</span>
        </div>
      )}
      <div className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-3 px-[26px] py-5">
        <div className="flex flex-col gap-6">
          <h2 className="text-[26px] leading-none font-normal text-brand-burgundy">{L.deliveryTitle}</h2>
          <p className="text-lg leading-snug font-light text-(--b-text-soft)">
            {schedule ? L.period(formatPeriod(schedule.period)) : L.chooseAtCheckout}
          </p>
        </div>
        <ScheduledBadge />
      </div>
    </section>
  )
}
