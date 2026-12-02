/**
 * @source dashboardPreviewTransport
 * @feature preview (TEMPORARY)
 * @purpose Raw Swagger `Dashboard` built from PREVIEW_ORDERS, so the home numbers match the
 *          orders table (no invented order counts).
 * @rules - Delete with src/preview/ when the endpoint is ready.
 *        - Part A numbers (active subscriptions, unavailable products) are small illustrative values.
 *        - Reference "today" is 2026-11-29; "soon" = within 7 days (Swagger Q16 default).
 * @used-by features/dashboard-home/api/dashboard.api.ts (only while its ENDPOINT_SOURCES line is "mock", dev only)
 */
import type { DashboardTransport } from "@/features/dashboard-home/api/dashboard.api"
import type { RawDashboard } from "@/features/dashboard-home/types/dashboard.types"
import { PREVIEW_ORDERS } from "@/preview/data/orders.data"
import { previewDelay } from "@/preview/preview-helpers"

const TODAY = "2026-11-29"
const IN_7_DAYS = "2026-12-06"

const open = PREVIEW_ORDERS.filter((o) => o.status !== "cancelled" && o.status !== "delivered")
const byNewest = [...PREVIEW_ORDERS].sort((a, b) => (a.created_at < b.created_at ? 1 : -1))
const upcoming = open
  .filter((o) => o.delivery_date && o.delivery_date >= TODAY && o.delivery_date <= IN_7_DAYS)
  .sort((a, b) => ((a.delivery_date ?? "") < (b.delivery_date ?? "") ? -1 : 1))

const PREVIEW_DASHBOARD: RawDashboard = {
  stats: {
    pending_orders: PREVIEW_ORDERS.filter((o) => o.status === "pending").length,
    preparing_orders: PREVIEW_ORDERS.filter((o) => o.status === "preparing").length,
    upcoming_deliveries: upcoming.length + 1,
    active_subscriptions: 12,
    unavailable_products: 2,
  },
  needs_attention: {
    pending_review: PREVIEW_ORDERS.filter((o) => o.status === "pending"),
    delivering_today: open.filter((o) => o.delivery_date === TODAY),
    preparation_starting_soon: open.filter(
      (o) => o.prepare_start_date && o.prepare_start_date >= TODAY && o.prepare_start_date <= IN_7_DAYS
    ),
  },
  latest_orders: byNewest.slice(0, 10),
  upcoming_deliveries: [
    ...upcoming.map((order) => ({ kind: "order" as const, date: order.delivery_date ?? TODAY, order })),
    {
      kind: "subscription_delivery" as const,
      date: "2026-12-01",
      subscription_delivery: { id: "701", subscription_id: "601", delivery_date: "2026-12-01", status: "scheduled" as const },
    },
  ],
}

export const dashboardPreviewTransport: DashboardTransport = {
  get: (signal) => previewDelay(PREVIEW_DASHBOARD, signal),
}
