/**
 * @component UpcomingTimeline
 * @feature dashboard-home
 * @purpose The upcoming deliveries of GET /dashboard grouped by day on a vertical timeline (today, tomorrow, dates),
 *          orders and subscription deliveries together.
 * @props upcoming, canOpen (orders.view).
 * @rules Days keep the API order. Each day shows up to 4 entries, then «+n». Today is marked burgundy.
 * @used-by DashboardHomePage
 */
import { CalendarDaysIcon, RepeatIcon, ShoppingBagIcon } from "lucide-react"
import { Link } from "react-router-dom"

import { orderDetailsPath } from "@/app/router/paths"
import { cn } from "@/lib/utils"
import { dashboardHomeLabels as L } from "@/features/dashboard-home/labels"
import type { DashboardSummary } from "@/features/dashboard-home/types/dashboard.types"
import { EmptyState } from "@/shared/components/empty-state/EmptyState"
import { displayValue, formatDate } from "@/shared/lib/format/date"
import { orderTypeLabels } from "@/shared/order-display/order-labels"

type Upcoming = NonNullable<DashboardSummary["upcoming"]>
const PER_DAY = 4

function isoDay(offset: number): string {
  const d = new Date()
  d.setDate(d.getDate() + offset)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`
}

export function UpcomingTimeline({ upcoming, canOpen }: { upcoming: Upcoming; canOpen: boolean }) {
  const days: { date: string; items: Upcoming }[] = []
  for (const item of upcoming) {
    const last = days[days.length - 1]
    if (last?.date === item.date) last.items.push(item)
    else days.push({ date: item.date, items: [item] })
  }
  const today = isoDay(0)
  const tomorrow = isoDay(1)

  return (
    <section className="flex flex-col rounded-[22px] border border-[var(--brand-stroke)] bg-card p-4 sm:p-5">
      <h2 className="flex items-center gap-2 text-xl font-bold">
        <CalendarDaysIcon className="size-5 text-primary" aria-hidden="true" />
        {L.upcoming.title}
      </h2>
      {days.length === 0 ? (
        <EmptyState bordered={false} icon={CalendarDaysIcon} title={L.upcoming.empty} className="p-4" />
      ) : (
        <ol className="m-stagger mt-4 flex flex-col">
          {days.map(({ date, items }) => {
            const isToday = date <= today
            return (
              <li key={date} className="relative grid grid-cols-[auto_1fr] gap-x-3 pb-4 last:pb-0">
                <span className="relative flex flex-col items-center">
                  <span className={cn("mt-1 size-3 rounded-full border-2", isToday ? "border-primary bg-primary" : "border-[var(--brand-stroke)] bg-[var(--brand-paper)]")} />
                  <span className="mt-1 w-px flex-1 bg-[var(--brand-stroke)]" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <h3 className={cn("text-sm", isToday ? "font-bold text-primary" : "text-muted-foreground")}>
                    {date === today ? L.timeline.today : date === tomorrow ? L.timeline.tomorrow : formatDate(date)}
                  </h3>
                  <ul className="mt-2 flex flex-col gap-1.5">
                    {items.slice(0, PER_DAY).map((item) => (
                      <li key={item.kind === "order" ? `o:${item.order.id}` : `s:${item.deliveryId}`} className="flex items-center gap-2 text-sm">
                        {item.kind === "order" ? (
                          <>
                            <ShoppingBagIcon className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                            {canOpen ? (
                              <Link to={orderDetailsPath(item.order.id)} className="font-bold text-primary tabular-nums hover:underline">
                                #{item.order.id}
                              </Link>
                            ) : (
                              <span className="font-bold tabular-nums">#{item.order.id}</span>
                            )}
                            <span className="truncate text-muted-foreground">
                              {orderTypeLabels[item.order.order_type]} · {displayValue(item.order.customer_name)}
                            </span>
                          </>
                        ) : (
                          <>
                            <RepeatIcon className="size-4 shrink-0 text-success" aria-hidden="true" />
                            <span>{L.upcoming.subscription(item.subscriptionId)}</span>
                          </>
                        )}
                      </li>
                    ))}
                    {items.length > PER_DAY && <li className="text-sm text-muted-foreground">{L.timeline.more(items.length - PER_DAY)}</li>}
                  </ul>
                </div>
              </li>
            )
          })}
        </ol>
      )}
    </section>
  )
}
