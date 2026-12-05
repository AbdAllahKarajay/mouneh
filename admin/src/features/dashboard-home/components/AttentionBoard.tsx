/**
 * @component AttentionBoard
 * @feature dashboard-home
 * @purpose «بدها منك هلق»: the three needs_attention groups of GET /dashboard (waiting for review, due today,
 *          preparation starting) as tabs with counts, each order one scannable line that opens the order.
 * @props attention (the three lists), canOpen (orders.view).
 * @rules Shows 5 orders per group, then «وn غيرها». Opens on the first group that has orders. A tab is presentation state only (no filter, no URL).
 *        An empty group says so in one calm line. Lines rise in one by one when the tab changes.
 *        A line: number | two fixed rows (customer + payment, grandma · delivery date + type) | arrow; nothing wraps.
 * @look Website: SectionHead with a light «كل الطلبات الجديدة» link; tabs like the website FilterTabs
 *       (cream bar, paper tabs, burgundy active, light text).
 * @used-by DashboardHomePage
 */
import { CalendarClockIcon, CalendarDaysIcon, ChevronLeftIcon, ClockIcon } from "lucide-react"
import { useState } from "react"
import { Link } from "react-router-dom"

import { orderDetailsPath, ROUTES } from "@/app/router/paths"
import { cn } from "@/lib/utils"
import { FilterBar } from "@/shared/components/filter-bar/FilterBar"
import { SectionHead } from "@/features/dashboard-home/components/SectionHead"
import { dashboardHomeLabels as L } from "@/features/dashboard-home/labels"
import type { DashboardOrder, DashboardSummary } from "@/features/dashboard-home/types/dashboard.types"
import { displayValue, formatDate } from "@/shared/lib/format/date"
import { PaymentStatusBadge } from "@/shared/order-display/OrderStatusBadges"
import { OrderTypeBadge } from "@/shared/order-display/OrderTypeIndicators"

type Attention = NonNullable<DashboardSummary["attention"]>
/** The board stays a glance: the full list is one click away (orders page). */
const BOARD_ROWS = 5

export function AttentionBoard({ attention, canOpen }: { attention: Attention; canOpen: boolean }) {
  const groups = [
    { id: "review", label: L.attention.pendingReview, icon: ClockIcon, orders: attention.pending_review },
    { id: "today", label: L.attention.deliveringToday, icon: CalendarDaysIcon, orders: attention.delivering_today },
    { id: "prep", label: L.attention.preparationStartingSoon, icon: CalendarClockIcon, orders: attention.preparation_starting_soon },
  ] as const
  const [picked, setPicked] = useState<string | null>(null)
  const current = groups.find((g) => g.id === picked) ?? groups.find((g) => g.orders.length > 0) ?? groups[0]

  return (
    <section aria-labelledby="home-board" className="flex min-w-0 flex-col rounded-[22px] border border-[var(--brand-stroke)] bg-card p-4 sm:p-5">
      <SectionHead
        id="home-board"
        title={L.board.title}
        link={canOpen ? { to: `${ROUTES.orders}?status=pending`, label: L.board.allPending } : undefined}
      />
      <FilterBar
        kind="tabs"
        label={L.board.title}
        className="mt-4"
        items={groups.map(({ id, label, icon, orders }) => ({ id, label, icon, count: orders.length }))}
        value={current.id}
        onChange={setPicked}
      />
      <div role="tabpanel" aria-label={current.label} className="mt-3 flex-1">
        {current.orders.length === 0 ? (
          <p className="m-fade grid min-h-28 place-items-center text-base font-light text-muted-foreground">{L.board.allClear}</p>
        ) : (
          <ul key={current.id} className="m-stagger flex flex-col gap-2">
            {current.orders.slice(0, BOARD_ROWS).map((order) => (
              <OrderLine key={order.id} order={order} canOpen={canOpen} />
            ))}
            {current.orders.length > BOARD_ROWS && (
              <li className="pt-1 text-center text-sm font-light text-muted-foreground">
                {L.board.more(current.orders.length - BOARD_ROWS)}
              </li>
            )}
          </ul>
        )}
      </div>
    </section>
  )
}

function OrderLine({ order, canOpen }: { order: DashboardOrder; canOpen: boolean }) {
  const content = (
    <>
      <span className="w-10 shrink-0 text-base font-bold text-primary tabular-nums">#{order.id}</span>
      <span className="flex min-w-0 flex-1 flex-col gap-1.5">
        <span className="flex items-center justify-between gap-3">
          <span className="min-w-0 truncate">{displayValue(order.customer_name)}</span>
          <PaymentStatusBadge status={order.payment_status} />
        </span>
        <span className="flex items-center justify-between gap-3">
          <span className="min-w-0 truncate text-sm font-light text-muted-foreground">
            {order.grandma_name}
            {order.delivery_date && <span className="whitespace-nowrap"> · {formatDate(order.delivery_date)}</span>}
          </span>
          <OrderTypeBadge orderType={order.order_type} />
        </span>
      </span>
      {canOpen && <ChevronLeftIcon className="size-4 shrink-0 text-muted-foreground ltr:rotate-180" aria-hidden="true" />}
    </>
  )
  const box = "flex items-center gap-3 rounded-[14px] border border-[var(--brand-stroke)]/70 bg-[var(--brand-paper)] px-4 py-3"
  return (
    <li>
      {canOpen ? (
        <Link
          to={orderDetailsPath(order.id)}
          aria-label={`${L.board.open} #${order.id}`}
          className={cn(box, "m-press outline-none hover:border-primary/40 hover:bg-[var(--brand-ivory)] focus-visible:ring-2 focus-visible:ring-ring")}
        >
          {content}
        </Link>
      ) : (
        <div className={box}>{content}</div>
      )}
    </li>
  )
}
