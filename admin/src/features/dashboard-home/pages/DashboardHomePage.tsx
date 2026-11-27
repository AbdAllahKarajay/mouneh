/**
 * @page DashboardHomePage
 * @feature dashboard-home
 * @purpose Dashboard home (ADM-30): statistics, orders requiring attention, recent orders,
 *          upcoming deliveries — all from the single Dashboard Summary API.
 * @data useDashboardSummary → dashboardApi.summary (PROPOSED, Contract 7).
 * @rules - No local aggregation: every number comes from the Backend summary.
 *        - Part A numbers (subscriptions, products) show "—" until provided.
 *        - Does not import other features; order display comes from shared/order-display.
 * @uses SectionCards (dashboard-01 block), DataTable, order display badges,
 *       LoadingState, ErrorState, EmptyState
 * @used-by router.tsx (/admin)
 * @spec concept.md §11.1 · IMPLEMENTATION_PLAN §11
 */
import {
  AlarmClockIcon,
  CalendarClockIcon,
  CalendarDaysIcon,
  ChefHatIcon,
  ClockIcon,
  CreditCardIcon,
  PackageXIcon,
  PartyPopperIcon,
  PlaneIcon,
  RepeatIcon,
  ShoppingBagIcon,
  SparklesIcon,
  TriangleAlertIcon,
} from "lucide-react"
import { useMemo } from "react"
import { Link } from "react-router-dom"

import { orderDetailsPath, ROUTES } from "@/app/router/paths"
import { SectionCards, type SectionCardItem } from "@/components/section-cards"
import { Button } from "@/components/ui/button"
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { dashboardHomeLabels as L } from "@/features/dashboard-home/labels"
import { useDashboardSummary } from "@/features/dashboard-home/hooks/useDashboardSummary"
import type {
  DashboardRecentOrder,
  DashboardSummary,
} from "@/features/dashboard-home/types/dashboard.types"
import { DataTable } from "@/shared/components/data-table/DataTable"
import { createDataTableColumnHelper } from "@/shared/components/data-table/data-table-features"
import { EmptyState } from "@/shared/components/empty-state/EmptyState"
import { ErrorState } from "@/shared/components/error-state/ErrorState"
import { LoadingState } from "@/shared/components/loading-state/LoadingState"
import { formatDate, formatDateTime } from "@/shared/lib/format/date"
import { orderTypeLabels } from "@/shared/order-display/order-labels"
import { OrderStatusBadge } from "@/shared/order-display/OrderStatusBadges"
import {
  GiftIndicator,
  OrderTypeBadge,
  ScheduledIndicator,
} from "@/shared/order-display/OrderTypeIndicators"

const col = createDataTableColumnHelper<DashboardRecentOrder>()

function statCards(summary: DashboardSummary): SectionCardItem[] {
  const s = summary.stats
  return [
    { label: L.stats.totalOrders, value: s.total_orders, icon: ShoppingBagIcon, href: ROUTES.orders },
    { label: L.stats.newOrders, value: s.new_orders, icon: SparklesIcon, href: `${ROUTES.orders}?status=pending` },
    { label: L.stats.preparingOrders, value: s.preparing_orders, icon: ChefHatIcon, href: `${ROUTES.orders}?status=preparing` },
    { label: L.stats.awaitingPayment, value: s.awaiting_payment_orders, icon: CreditCardIcon, href: `${ROUTES.orders}?status=awaiting_payment` },
    { label: L.stats.newShippingOrders, value: s.new_shipping_orders, icon: PlaneIcon, href: `${ROUTES.ordersShipping}?status=pending` },
    { label: L.stats.newEventOrders, value: s.new_event_orders, icon: PartyPopperIcon, href: `${ROUTES.events}?status=pending` },
    {
      label: L.stats.activeSubscriptions,
      value: s.active_subscriptions,
      icon: RepeatIcon,
      hint: s.active_subscriptions === null ? L.stats.partANotProvided : undefined,
    },
    {
      label: L.stats.outOfStock,
      value: s.out_of_stock_products,
      icon: PackageXIcon,
      hint: s.out_of_stock_products === null ? L.stats.partANotProvided : undefined,
    },
  ]
}

function AttentionCard({ summary }: { summary: DashboardSummary }) {
  const a = summary.attention
  const rows = [
    { label: L.attention.pendingReview, value: a.pending_review, icon: ClockIcon, href: `${ROUTES.orders}?status=pending` },
    { label: L.attention.paymentDeadlineSoon, value: a.payment_deadline_soon, icon: AlarmClockIcon, href: `${ROUTES.orders}?status=awaiting_payment` },
    { label: L.attention.dueToday, value: a.due_today, icon: CalendarDaysIcon, href: `${ROUTES.orders}?sort=delivery_date&dir=asc` },
    { label: L.attention.prepareStartSoon, value: a.prepare_start_soon, icon: CalendarClockIcon, href: ROUTES.ordersScheduled },
    { label: L.attention.outOfStock, value: a.out_of_stock_products, icon: PackageXIcon, href: ROUTES.products },
  ]
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <TriangleAlertIcon className="size-4 text-warning" aria-hidden="true" />
          {L.attention.title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="divide-y">
          {rows.map(({ label, value, icon: Icon, href }) => (
            <li key={label} className="flex items-center gap-3 py-2.5">
              <Icon className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              <span className="flex-1 text-sm">{label}</span>
              <span className="font-semibold tabular-nums">{value === null ? "—" : value}</span>
              {value ? (
                <Button asChild variant="ghost" size="xs">
                  <Link to={href}>{L.attention.view}</Link>
                </Button>
              ) : null}
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  )
}

function UpcomingCard({ summary }: { summary: DashboardSummary }) {
  const items = summary.upcoming_deliveries
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <CalendarDaysIcon className="size-4 text-primary" aria-hidden="true" />
          {L.upcoming.title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {items.length === 0 ? (
          <EmptyState bordered={false} icon={CalendarDaysIcon} title={L.upcoming.empty} className="p-4" />
        ) : (
          <ul className="divide-y">
            {items.map((item) => (
              <li key={`${item.kind}:${item.id}`} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2.5 text-sm">
                {item.kind === "order" ? (
                  <Link to={orderDetailsPath(item.id)} className="font-medium text-primary hover:underline">
                    {item.reference}
                  </Link>
                ) : (
                  <span className="font-medium">
                    {L.upcoming.subscription} {item.reference}
                  </span>
                )}
                {item.order_type && (
                  <span className="text-muted-foreground">{orderTypeLabels[item.order_type]}</span>
                )}
                {item.customer_name && <span className="text-muted-foreground">{item.customer_name}</span>}
                <span className="ms-auto whitespace-nowrap">
                  <span className="text-muted-foreground">{L.upcoming.dateKind[item.date_kind]}: </span>
                  {formatDate(item.date)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}

export function DashboardHomePage() {
  const { data, error, isLoading, isRetrying, refetch } = useDashboardSummary()

  const recentColumns = useMemo(
    () =>
      col.columns([
        col.accessor("order_number", {
          header: L.recent.orderNumber,
          enableSorting: false,
          cell: ({ row }) => (
            <Link to={orderDetailsPath(row.original.id)} className="font-medium text-primary hover:underline">
              {row.original.order_number}
            </Link>
          ),
        }),
        col.accessor("customer_name", { header: L.recent.customer, enableSorting: false }),
        col.accessor("grandma_name", { header: L.recent.grandma, enableSorting: false }),
        col.accessor("order_type", {
          header: L.recent.type,
          enableSorting: false,
          cell: ({ getValue }) => <OrderTypeBadge orderType={getValue()} />,
        }),
        col.display({
          id: "flags",
          header: L.recent.flags,
          cell: ({ row }) => (
            <span className="flex gap-3">
              <ScheduledIndicator value={row.original.is_scheduled} />
              <GiftIndicator value={row.original.is_gift} />
            </span>
          ),
        }),
        col.accessor("created_at", {
          header: L.recent.date,
          enableSorting: false,
          cell: ({ getValue }) => <span className="whitespace-nowrap">{formatDateTime(getValue())}</span>,
        }),
        col.accessor("status", {
          header: L.recent.status,
          enableSorting: false,
          cell: ({ getValue }) => <OrderStatusBadge status={getValue()} />,
        }),
      ]),
    []
  )

  let content
  if (isLoading) {
    content = <LoadingState className="min-h-64" />
  } else if (error) {
    content = <ErrorState description={error.message} onRetry={refetch} isRetrying={isRetrying} />
  } else if (data) {
    content = (
      <>
        <SectionCards items={statCards(data)} />
        <div className="grid gap-4 lg:grid-cols-2">
          <AttentionCard summary={data} />
          <UpcomingCard summary={data} />
        </div>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <ShoppingBagIcon className="size-4 text-primary" aria-hidden="true" />
              {L.recent.title}
            </CardTitle>
            <CardAction>
              <Button asChild variant="outline" size="sm">
                <Link to={ROUTES.orders}>{L.recent.viewAll}</Link>
              </Button>
            </CardAction>
          </CardHeader>
          <CardContent>
            <DataTable
              columns={recentColumns}
              data={data.recent_orders}
              getRowId={(order) => order.id}
              emptyIcon={ShoppingBagIcon}
              emptyTitle={L.recent.empty}
            />
          </CardContent>
        </Card>
      </>
    )
  }

  return <div className="flex flex-1 flex-col gap-4 p-4 md:gap-6 md:p-6">{content}</div>
}
