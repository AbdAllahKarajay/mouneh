/**
 * @component UpcomingTimeline
 * @feature dashboard-home
 * @purpose The upcoming deliveries of GET /dashboard as a day agenda: per day a small date tile (day + month)
 *          beside the day's name (اليوم / بكرا / weekday) and its count, then the day's deliveries hanging from a
 *          dashed line under the tile, one compact row each (order number, customer, order type).
 * @props upcoming, canOpen (orders.view), className (the page gives it the board's height on xl).
 * @rules Days keep the API order. Each day shows up to 4 entries, then «+n كمان». Tile tones: today burgundy,
 *        overdue notice (sand/brown, labelled «متأخر»), later days cream. The tile keeps its size (never stretches
 *        with the list). The list scrolls inside the card, so the card never grows past its row.
 *        Header link «كل التسليمات» → the orders table sorted by delivery date (orders.view only).
 * @look Same card as the board (radius 22, sand stroke); rows are paper boxes like the board's order lines.
 * @used-by DashboardHomePage
 */
import { CalendarDaysIcon, RepeatIcon } from "lucide-react"
import { Link } from "react-router-dom"

import { orderDetailsPath, ROUTES } from "@/app/router/paths"
import { cn } from "@/lib/utils"
import { SectionHead } from "@/features/dashboard-home/components/SectionHead"
import { dashboardHomeLabels as L } from "@/features/dashboard-home/labels"
import type { DashboardOrder, DashboardSummary } from "@/features/dashboard-home/types/dashboard.types"
import { EmptyState } from "@/shared/components/empty-state/EmptyState"
import { displayValue } from "@/shared/lib/format/date"
import { orderTypeLabels } from "@/shared/order-display/order-labels"

type Upcoming = NonNullable<DashboardSummary["upcoming"]>
type DayTone = "today" | "overdue" | "later"
const PER_DAY = 4

function isoDay(offset: number): string {
  const d = new Date()
  d.setDate(d.getDate() + offset)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`
}

const dayNumber = new Intl.DateTimeFormat("ar-u-nu-latn", { day: "numeric" })
const monthName = new Intl.DateTimeFormat("ar-u-nu-latn", { month: "long" })
const weekdayName = new Intl.DateTimeFormat("ar-u-nu-latn", { weekday: "long" })

const tileTone: Record<DayTone, string> = {
  today: "bg-primary text-primary-foreground",
  overdue: "bg-[var(--brand-notice)] text-[var(--brand-notice-text)]",
  later: "bg-[var(--brand-cream)] text-[var(--brand-dark-brown)]",
}

function DateTile({ date, tone }: { date: string; tone: DayTone }) {
  const d = new Date(`${date}T00:00:00`)
  return (
    <span
      aria-hidden="true"
      className={cn("flex size-12 shrink-0 flex-col items-center justify-center rounded-[14px] leading-none", tileTone[tone])}
    >
      <span className="text-lg font-bold tabular-nums">{dayNumber.format(d)}</span>
      <span className="mt-0.5 text-[10px] font-light">{monthName.format(d)}</span>
    </span>
  )
}

export function UpcomingTimeline({
  upcoming,
  canOpen,
  className,
}: {
  upcoming: Upcoming
  canOpen: boolean
  className?: string
}) {
  const days: { date: string; items: Upcoming }[] = []
  for (const item of upcoming) {
    const last = days[days.length - 1]
    if (last?.date === item.date) last.items.push(item)
    else days.push({ date: item.date, items: [item] })
  }
  const today = isoDay(0)
  const tomorrow = isoDay(1)

  return (
    <section
      aria-labelledby="home-upcoming"
      className={cn("flex min-w-0 flex-col rounded-[22px] border border-[var(--brand-stroke)] bg-card p-4 sm:p-5", className)}
    >
      <SectionHead
        id="home-upcoming"
        title={L.upcoming.title}
        link={canOpen ? { to: `${ROUTES.orders}?sort=delivery_date`, label: L.upcoming.all } : undefined}
      />
      {days.length === 0 ? (
        <EmptyState bordered={false} icon={CalendarDaysIcon} title={L.upcoming.empty} className="flex-1 p-4" />
      ) : (
        <ol className="m-stagger -me-2 mt-4 flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto pe-2">
          {days.map(({ date, items }) => {
            const tone: DayTone = date === today ? "today" : date < today ? "overdue" : "later"
            const dayLabel =
              date === today
                ? L.timeline.today
                : date === tomorrow
                  ? L.timeline.tomorrow
                  : weekdayName.format(new Date(`${date}T00:00:00`))
            return (
              <li key={date}>
                <h3 className="flex items-center gap-3">
                  <DateTile date={date} tone={tone} />
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className={cn("text-base", tone === "today" ? "font-bold text-primary" : "text-foreground")}>
                      {dayLabel}
                      {tone === "overdue" && (
                        <span className="ms-2 rounded-full bg-[var(--brand-notice)] px-2 py-0.5 text-xs font-normal text-[var(--brand-notice-text)]">
                          {L.timeline.overdue}
                        </span>
                      )}
                    </span>
                    <span className="text-xs font-light text-muted-foreground">{L.upcoming.count(items.length)}</span>
                  </span>
                </h3>
                <ul className="ms-6 mt-2 flex flex-col gap-1.5 border-s-2 border-dashed border-[var(--brand-stroke)] ps-4">
                  {items.slice(0, PER_DAY).map((item) => (
                    <li key={item.kind === "order" ? `o:${item.order.id}` : `s:${item.deliveryId}`}>
                      {item.kind === "order" ? (
                        <UpcomingOrder order={item.order} canOpen={canOpen} />
                      ) : (
                        <span className={row}>
                          <RepeatIcon className="size-4 shrink-0 text-success" aria-hidden="true" />
                          <span className="min-w-0 flex-1 truncate">{L.upcoming.subscription(item.subscriptionId)}</span>
                        </span>
                      )}
                    </li>
                  ))}
                  {items.length > PER_DAY && (
                    <li className="px-1 text-xs font-light text-muted-foreground">{L.timeline.more(items.length - PER_DAY)}</li>
                  )}
                </ul>
              </li>
            )
          })}
        </ol>
      )}
    </section>
  )
}

const row =
  "flex min-h-11 items-center gap-3 rounded-[12px] border border-[var(--brand-stroke)]/70 bg-[var(--brand-paper)] px-3 py-2 text-sm"

function UpcomingOrder({ order, canOpen }: { order: DashboardOrder; canOpen: boolean }) {
  const content = (
    <>
      <span className="font-bold text-primary tabular-nums">#{order.id}</span>
      <span className="min-w-0 flex-1 truncate">{displayValue(order.customer_name)}</span>
      <span className="shrink-0 rounded-full bg-[var(--brand-cream)] px-2.5 py-0.5 text-xs font-light text-[var(--brand-text-soft)]">
        {orderTypeLabels[order.order_type]}
      </span>
    </>
  )
  return canOpen ? (
    <Link
      to={orderDetailsPath(order.id)}
      className={cn(row, "m-press outline-none hover:border-primary/40 hover:bg-[var(--brand-ivory)] focus-visible:ring-2 focus-visible:ring-ring")}
    >
      {content}
    </Link>
  ) : (
    <span className={row}>{content}</span>
  )
}
