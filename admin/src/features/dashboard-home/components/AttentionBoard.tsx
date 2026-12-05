/**
 * @component AttentionBoard
 * @feature dashboard-home
 * @purpose «بدها منك هلق»: the three needs_attention groups of GET /dashboard (waiting for review, due today,
 *          preparation starting) as tabs with counts, each order one scannable line that opens the order.
 * @props attention (the three lists), canOpen (orders.view).
 * @rules Opens on the first group that has orders. A tab is presentation state only (no filter, no URL).
 *        An empty group says so in one calm line. Lines rise in one by one when the tab changes.
 * @look Website: SectionHead with a light «كل الطلبات الجديدة» link; tabs like the website FilterTabs
 *       (cream bar, paper tabs, burgundy active, light text).
 * @used-by DashboardHomePage
 */
import { CalendarClockIcon, CalendarDaysIcon, ChevronLeftIcon, ClockIcon } from "lucide-react"
import { useState } from "react"
import { Link } from "react-router-dom"

import { orderDetailsPath, ROUTES } from "@/app/router/paths"
import { cn } from "@/lib/utils"
import { SectionHead } from "@/features/dashboard-home/components/SectionHead"
import { dashboardHomeLabels as L } from "@/features/dashboard-home/labels"
import type { DashboardOrder, DashboardSummary } from "@/features/dashboard-home/types/dashboard.types"
import { displayValue, formatDate } from "@/shared/lib/format/date"
import { PaymentStatusBadge } from "@/shared/order-display/OrderStatusBadges"
import { OrderTypeBadge } from "@/shared/order-display/OrderTypeIndicators"

type Attention = NonNullable<DashboardSummary["attention"]>

export function AttentionBoard({ attention, canOpen }: { attention: Attention; canOpen: boolean }) {
  const groups = [
    { id: "review", label: L.attention.pendingReview, icon: ClockIcon, orders: attention.pending_review },
    { id: "today", label: L.attention.deliveringToday, icon: CalendarDaysIcon, orders: attention.delivering_today },
    { id: "prep", label: L.attention.preparationStartingSoon, icon: CalendarClockIcon, orders: attention.preparation_starting_soon },
  ] as const
  const [picked, setPicked] = useState<string | null>(null)
  const current = groups.find((g) => g.id === picked) ?? groups.find((g) => g.orders.length > 0) ?? groups[0]

  return (
    <section aria-labelledby="home-board" className="flex flex-col rounded-[22px] border border-[var(--brand-stroke)] bg-card p-4 sm:p-5">
      <SectionHead
        id="home-board"
        title={L.board.title}
        link={canOpen ? { to: `${ROUTES.orders}?status=pending`, label: L.board.allPending } : undefined}
      />
      <div role="tablist" aria-label={L.board.title} className="mt-4 flex flex-wrap gap-2 rounded-[14px] border border-[var(--brand-stroke)] bg-[var(--brand-cream)] p-2">
        {groups.map(({ id, label, icon: Icon, orders }) => {
          const active = id === current.id
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setPicked(id)}
              className={cn(
                "m-press flex min-h-10 min-w-fit grow basis-0 items-center justify-center gap-2 rounded-[8px] px-3 text-sm font-light outline-none focus-visible:ring-2 focus-visible:ring-ring max-sm:basis-full",
                active ? "bg-primary text-primary-foreground" : "bg-[var(--brand-paper)] text-foreground hover:bg-[var(--brand-paper)]/70"
              )}
            >
              <Icon className="size-4" aria-hidden="true" />
              {label}
              <span
                className={cn(
                  "min-w-6 rounded-full px-1.5 text-xs leading-5 tabular-nums",
                  active ? "bg-primary-foreground/20" : orders.length > 0 ? "bg-primary text-primary-foreground" : "bg-[var(--brand-paper)] text-muted-foreground"
                )}
              >
                {orders.length}
              </span>
            </button>
          )
        })}
      </div>
      <div role="tabpanel" aria-label={current.label} className="mt-3 flex-1">
        {current.orders.length === 0 ? (
          <p className="m-fade grid min-h-28 place-items-center text-base font-light text-muted-foreground">{L.board.allClear}</p>
        ) : (
          <ul key={current.id} className="m-stagger flex flex-col gap-2">
            {current.orders.map((order) => (
              <OrderLine key={order.id} order={order} canOpen={canOpen} />
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}

function OrderLine({ order, canOpen }: { order: DashboardOrder; canOpen: boolean }) {
  const content = (
    <>
      <span className="text-base font-bold text-primary tabular-nums">#{order.id}</span>
      <span className="min-w-0 flex-1 basis-40">
        <span className="block truncate">{displayValue(order.customer_name)}</span>
        <span className="block truncate text-sm font-light text-muted-foreground">{order.grandma_name}</span>
      </span>
      <span className="flex flex-wrap items-center gap-2">
        <OrderTypeBadge orderType={order.order_type} />
        <PaymentStatusBadge status={order.payment_status} />
      </span>
      {order.delivery_date && <span className="text-sm whitespace-nowrap text-muted-foreground">{formatDate(order.delivery_date)}</span>}
      {canOpen && <ChevronLeftIcon className="size-4 text-muted-foreground ltr:rotate-180" aria-hidden="true" />}
    </>
  )
  const box = "flex flex-wrap items-center gap-x-4 gap-y-2 rounded-[14px] border border-[var(--brand-stroke)]/70 bg-[var(--brand-paper)] px-4 py-3"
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
