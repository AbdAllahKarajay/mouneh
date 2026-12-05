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
 * @layout Website-inspired composition (docs/DESIGN_DIRECTION.md §3): WelcomeBanner (like the website
 *         shipping hero, with the dashboard illustration and colored pills carrying the real counts) → PulseStrip (sand band like the website FeaturesStrip) → AttentionBoard «بدها منك هلق» beside
 *         UpcomingTimeline → latest orders (first 6; the board already holds the open ones). Section titles use
 *         SectionHead (website section title + light «عرض الكل» link). Blocks rise in one after the other.
 * @uses WelcomeBanner, PulseStrip, SectionHead, AttentionBoard, UpcomingTimeline, DataTable, order display badges,
 *       usePermission, useAuth, LoadingState, ErrorState, EmptyState
 * @used-by router.tsx (/admin)
 * @spec concept.md §14 · swagger GET /admin/dashboard
 */
import {
  ChefHatIcon,
  ListIcon,
  PackageXIcon,
  RepeatIcon,
  ShoppingBagIcon,
  SparklesIcon,
  TriangleAlertIcon,
  TruckIcon,
} from "lucide-react"
import { useMemo } from "react"
import { Link } from "react-router-dom"

import { PERMISSIONS } from "@/app/config/permissions-config"
import { orderDetailsPath, ROUTES } from "@/app/router/paths"
import { AttentionBoard } from "@/features/dashboard-home/components/AttentionBoard"
import { PulseStrip, type PulseItem } from "@/features/dashboard-home/components/PulseStrip"
import { SectionHead } from "@/features/dashboard-home/components/SectionHead"
import { UpcomingTimeline } from "@/features/dashboard-home/components/UpcomingTimeline"
import { WelcomeBanner, type Shortcut } from "@/features/dashboard-home/components/WelcomeBanner"
import { useDashboardSummary } from "@/features/dashboard-home/hooks/useDashboardSummary"
import { dashboardHomeLabels as L } from "@/features/dashboard-home/labels"
import type { DashboardOrder, DashboardStats } from "@/features/dashboard-home/types/dashboard.types"
import { cn } from "@/lib/utils"
import { DataTable } from "@/shared/components/data-table/DataTable"
import { createDataTableColumnHelper } from "@/shared/components/data-table/data-table-features"
import { EmptyState } from "@/shared/components/empty-state/EmptyState"
import { ErrorState } from "@/shared/components/error-state/ErrorState"
import { LoadingState } from "@/shared/components/loading-state/LoadingState"
import { useAuth } from "@/shared/hooks/useAuth"
import { usePermission } from "@/shared/hooks/usePermission"
import { displayValue, formatDateTime } from "@/shared/lib/format/date"
import { OrderStatusBadge, PaymentStatusBadge } from "@/shared/order-display/OrderStatusBadges"
import { GiftIndicator, OrderTypeBadge, ScheduledIndicator } from "@/shared/order-display/OrderTypeIndicators"

const col = createDataTableColumnHelper<DashboardOrder>()
/** The board above already lists the open orders; the latest list stays short (display only). */
const LATEST_ROWS = 6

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

function pulseItems(s: DashboardStats, access: Access): PulseItem[] {
  const ordersLink = (query: string) => (access.orders ? `${ROUTES.orders}${query}` : undefined)
  return [
    { label: L.stats.pendingOrders, value: s.pending_orders, icon: SparklesIcon, href: ordersLink("?status=pending") },
    { label: L.stats.preparingOrders, value: s.preparing_orders, icon: ChefHatIcon, href: ordersLink("?status=preparing") },
    {
      label: L.stats.upcomingDeliveries,
      hint: L.stats.upcomingHint,
      value: s.upcoming_deliveries,
      icon: TruckIcon,
      href: ordersLink("?sort=delivery_date"),
    },
    { label: L.stats.activeSubscriptions, value: s.active_subscriptions, icon: RepeatIcon, href: access.subscriptions ? ROUTES.subscriptions : undefined },
    {
      label: L.stats.unavailableProducts,
      value: s.unavailable_products,
      icon: PackageXIcon,
      href: access.products ? ROUTES.products : undefined,
      alert: s.unavailable_products > 0,
    },
  ]
}

function shortcuts(access: Access, pending: number | null, today: number | null): Shortcut[] {
  const list: Shortcut[] = []
  if (access.orders) {
    list.push({
      label: pending === null ? L.welcome.reviewOrders : L.welcome.pendingPill(pending),
      to: `${ROUTES.orders}?status=pending`,
      icon: SparklesIcon,
      tone: "orange",
    })
    list.push({
      label: today === null ? L.welcome.upcoming : L.welcome.todayPill(today),
      to: `${ROUTES.orders}?sort=delivery_date`,
      icon: TruckIcon,
      tone: "olive",
    })
    list.push({ label: L.welcome.allOrders, to: ROUTES.orders, icon: ListIcon, tone: "burgundy" })
  }
  return list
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
  const { user } = useAuth()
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
    const pending = data.attention ? data.attention.pending_review.length : (data.stats?.pending_orders ?? null)
    const today = data.attention ? data.attention.delivering_today.length : null
    content = (
      <>
        <WelcomeBanner
          name={user?.name ?? ""}
          pending={pending}
          today={today}
          shortcuts={shortcuts(access, pending, today)}
        />
        {data.stats && <PulseStrip items={pulseItems(data.stats, access)} />}
        {(data.attention || data.upcoming) && (
          <div className="grid gap-4 md:gap-5 xl:auto-rows-[minmax(420px,auto)] xl:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
            {data.attention && <AttentionBoard attention={data.attention} canOpen={access.orders} />}
            {data.upcoming && (
              <UpcomingTimeline
                upcoming={data.upcoming}
                canOpen={access.orders}
                // Beside the board (xl) the agenda takes the board's height and scrolls inside; alone it sizes itself.
                className={cn(data.attention ? "max-xl:max-h-[480px] xl:h-0 xl:min-h-full" : "max-h-[480px]")}
              />
            )}
          </div>
        )}
        {data.latest_orders && (
          <section aria-labelledby="home-latest" className="flex flex-col gap-4">
            <SectionHead
              id="home-latest"
              title={L.recent.title}
              link={access.orders ? { to: ROUTES.orders, label: L.recent.viewAll } : undefined}
            />
            <DataTable
              columns={recentColumns}
              data={data.latest_orders.slice(0, LATEST_ROWS)}
              getRowId={(order) => order.id}
              emptyIcon={ShoppingBagIcon}
              emptyTitle={L.recent.empty}
            />
          </section>
        )}
      </>
    )
  }

  return <div className="m-stagger flex flex-1 flex-col gap-5 p-4 md:gap-7 md:p-6 lg:p-8">{content}</div>
}
