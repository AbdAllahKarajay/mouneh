/**
 * @page DashboardHomePage
 * @feature dashboard-home
 * @purpose Daily follow-up screen (concept §14): stat cards, orders needing action, latest
 *          orders and upcoming deliveries — all from GET /admin/dashboard.
 * @data useDashboardSummary → dashboardApi.summary.
 * @rules - Each block is shown only with its permission: stats ← dashboard.view_stats;
 *          "needs action" ← dashboard.view_attention_orders; upcoming ←
 *          dashboard.view_upcoming_deliveries. Latest orders (≤ 10) come with
 *          dashboard.view_attention_orders. A block the Backend leaves out is not shown.
 *        - A card / row links to its section only when the admin may view it (orders.view,
 *          products.view, subscriptions.view). Part A pages are linked without filters.
 *        - No local aggregation: every number comes from the Backend.
 *        - Does not import other features; order display comes from shared/order-display.
 * @rules-motion Stat cards and the attention / upcoming cards rise one after the other (m-stagger).
 * @uses SectionCards (dashboard-01 block), DataTable, order display badges, usePermission,
 *       LoadingState, ErrorState, EmptyState
 * @used-by router.tsx (/admin)
 * @spec concept.md §14 · swagger GET /admin/dashboard
 */
import {
  CalendarClockIcon,
  CalendarDaysIcon,
  ChefHatIcon,
  ClockIcon,
  PackageXIcon,
  RepeatIcon,
  ShoppingBagIcon,
  SparklesIcon,
  TriangleAlertIcon,
  TruckIcon,
} from "lucide-react"
import { useMemo, type ReactNode } from "react"
import { Link } from "react-router-dom"

import { PERMISSIONS } from "@/app/config/permissions-config"
import { orderDetailsPath, ROUTES } from "@/app/router/paths"
import { SectionCards, type SectionCardItem } from "@/components/section-cards"
import { Button } from "@/components/ui/button"
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useDashboardSummary } from "@/features/dashboard-home/hooks/useDashboardSummary"
import { dashboardHomeLabels as L } from "@/features/dashboard-home/labels"
import type { DashboardOrder, DashboardStats, DashboardSummary } from "@/features/dashboard-home/types/dashboard.types"
import { DataTable } from "@/shared/components/data-table/DataTable"
import { createDataTableColumnHelper } from "@/shared/components/data-table/data-table-features"
import { EmptyState } from "@/shared/components/empty-state/EmptyState"
import { ErrorState } from "@/shared/components/error-state/ErrorState"
import { LoadingState } from "@/shared/components/loading-state/LoadingState"
import { usePermission } from "@/shared/hooks/usePermission"
import { displayValue, formatDate, formatDateTime } from "@/shared/lib/format/date"
import { orderTypeLabels } from "@/shared/order-display/order-labels"
import { OrderStatusBadge, PaymentStatusBadge } from "@/shared/order-display/OrderStatusBadges"
import { GiftIndicator, OrderTypeBadge, ScheduledIndicator } from "@/shared/order-display/OrderTypeIndicators"

const col = createDataTableColumnHelper<DashboardOrder>()

type Access = { orders: boolean; products: boolean; subscriptions: boolean }

function OrderRef({ id, canOpen }: { id: string; canOpen: boolean }) {
  return canOpen ? (
    <Link to={orderDetailsPath(id)} className="font-medium text-primary hover:underline">
      #{id}
    </Link>
  ) : (
    <span className="font-medium">#{id}</span>
  )
}

function statCards(s: DashboardStats, access: Access): SectionCardItem[] {
  const ordersLink = (query: string) => (access.orders ? `${ROUTES.orders}${query}` : undefined)
  return [
    { label: L.stats.pendingOrders, value: s.pending_orders, icon: SparklesIcon, href: ordersLink("?status=pending") },
    { label: L.stats.preparingOrders, value: s.preparing_orders, icon: ChefHatIcon, href: ordersLink("?status=preparing") },
    { label: L.stats.upcomingDeliveries, value: s.upcoming_deliveries, icon: TruckIcon, href: ordersLink("?sort=delivery_date") },
    {
      label: L.stats.activeSubscriptions,
      value: s.active_subscriptions,
      icon: RepeatIcon,
      href: access.subscriptions ? ROUTES.subscriptions : undefined,
    },
    {
      label: L.stats.unavailableProducts,
      value: s.unavailable_products,
      icon: PackageXIcon,
      href: access.products ? ROUTES.products : undefined,
    },
  ]
}

function TitledCard({ icon, title, action, children }: { icon: ReactNode; title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          {icon}
          {title}
        </CardTitle>
        {action && <CardAction>{action}</CardAction>}
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  )
}

type Attention = NonNullable<DashboardSummary["attention"]>

function AttentionCard({ attention, canOpen }: { attention: Attention; canOpen: boolean }) {
  const groups = [
    { label: L.attention.pendingReview, icon: ClockIcon, orders: attention.pending_review },
    { label: L.attention.deliveringToday, icon: CalendarDaysIcon, orders: attention.delivering_today },
    { label: L.attention.preparationStartingSoon, icon: CalendarClockIcon, orders: attention.preparation_starting_soon },
  ]
  return (
    <TitledCard icon={<TriangleAlertIcon className="size-4 text-warning" aria-hidden="true" />} title={L.attention.title}>
      <div className="flex flex-col gap-4">
        {groups.map(({ label, icon: Icon, orders }) => (
          <section key={label} className="flex flex-col gap-1.5">
            <h3 className="flex items-center gap-2 text-sm font-medium">
              <Icon className="size-4 text-muted-foreground" aria-hidden="true" />
              {label}
              <span className="ms-auto tabular-nums text-muted-foreground">{orders.length}</span>
            </h3>
            {orders.length === 0 ? (
              <p className="text-sm text-muted-foreground">{L.attention.empty}</p>
            ) : (
              <ul className="divide-y rounded-md border">
                {orders.map((order) => (
                  <li key={order.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2 text-sm">
                    <OrderRef id={order.id} canOpen={canOpen} />
                    <span className="text-muted-foreground">{orderTypeLabels[order.order_type]}</span>
                    <span className="text-muted-foreground">{order.grandma_name}</span>
                    <span className="ms-auto flex items-center gap-2">
                      <PaymentStatusBadge status={order.payment_status} />
                      {order.delivery_date && <span className="whitespace-nowrap">{formatDate(order.delivery_date)}</span>}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>
    </TitledCard>
  )
}

type Upcoming = NonNullable<DashboardSummary["upcoming"]>

function UpcomingCard({ upcoming, canOpen }: { upcoming: Upcoming; canOpen: boolean }) {
  return (
    <TitledCard icon={<CalendarDaysIcon className="size-4 text-primary" aria-hidden="true" />} title={L.upcoming.title}>
      {upcoming.length === 0 ? (
        <EmptyState bordered={false} icon={CalendarDaysIcon} title={L.upcoming.empty} className="p-4" />
      ) : (
        <ul className="divide-y">
          {upcoming.map((item) => (
            <li
              key={item.kind === "order" ? `o:${item.order.id}` : `s:${item.deliveryId}`}
              className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2.5 text-sm"
            >
              {item.kind === "order" ? (
                <>
                  <OrderRef id={item.order.id} canOpen={canOpen} />
                  <span className="text-muted-foreground">{orderTypeLabels[item.order.order_type]}</span>
                  <span className="text-muted-foreground">{displayValue(item.order.customer_name)}</span>
                </>
              ) : (
                <span className="font-medium">{L.upcoming.subscription(item.subscriptionId)}</span>
              )}
              <span className="ms-auto whitespace-nowrap">{formatDate(item.date)}</span>
            </li>
          ))}
        </ul>
      )}
    </TitledCard>
  )
}

export function DashboardHomePage() {
  const { can } = usePermission()
  const show = {
    stats: can(PERMISSIONS.dashboardViewStats),
    attention: can(PERMISSIONS.dashboardViewAttentionOrders),
    upcoming: can(PERMISSIONS.dashboardViewUpcomingDeliveries),
  }
  const access: Access = {
    orders: can(PERMISSIONS.ordersView),
    products: can(PERMISSIONS.productsView),
    subscriptions: can(PERMISSIONS.subscriptionsView),
  }
  const { data, error, isLoading, isRetrying, refetch } = useDashboardSummary()

  const recentColumns = useMemo(
    () =>
      col.columns([
        col.accessor("id", {
          header: L.recent.orderNumber,
          enableSorting: false,
          cell: ({ getValue }) => <OrderRef id={getValue()} canOpen={access.orders} />,
        }),
        col.accessor("customer_name", {
          header: L.recent.customer,
          enableSorting: false,
          cell: ({ getValue }) => displayValue(getValue()),
        }),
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
        col.accessor("payment_status", {
          header: L.recent.payment,
          enableSorting: false,
          cell: ({ getValue }) => <PaymentStatusBadge status={getValue()} />,
        }),
      ]),
    [access.orders]
  )

  let content
  if (!show.stats && !show.attention && !show.upcoming) {
    content = <EmptyState icon={TriangleAlertIcon} title={L.noAccess} />
  } else if (isLoading) {
    content = <LoadingState className="min-h-64" />
  } else if (error) {
    content = <ErrorState kind={error.kind} description={error.message} onRetry={refetch} isRetrying={isRetrying} />
  } else if (data) {
    content = (
      <>
        {data.stats && <SectionCards items={statCards(data.stats, access)} />}
        {(data.attention || data.upcoming) && (
          <div className="m-stagger grid gap-4 lg:grid-cols-2">
            {data.attention && <AttentionCard attention={data.attention} canOpen={access.orders} />}
            {data.upcoming && <UpcomingCard upcoming={data.upcoming} canOpen={access.orders} />}
          </div>
        )}
        {data.latest_orders && <TitledCard
          icon={<ShoppingBagIcon className="size-4 text-primary" aria-hidden="true" />}
          title={L.recent.title}
          action={
            access.orders ? (
              <Button asChild variant="outline" size="sm">
                <Link to={ROUTES.orders}>{L.recent.viewAll}</Link>
              </Button>
            ) : undefined
          }
        >
          <DataTable
            columns={recentColumns}
            data={data.latest_orders}
            getRowId={(order) => order.id}
            emptyIcon={ShoppingBagIcon}
            emptyTitle={L.recent.empty}
          />
        </TitledCard>}
      </>
    )
  }

  return <div className="flex flex-1 flex-col gap-4 p-4 md:gap-6 md:p-6">{content}</div>
}
