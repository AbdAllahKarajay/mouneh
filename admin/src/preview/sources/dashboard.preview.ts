/**
 * @source dashboardPreviewApi
 * @feature preview (TEMPORARY)
 * @purpose Dashboard Summary built from PREVIEW_ORDERS so the home numbers match the orders
 *          table exactly (no invented counts).
 * @rules - TODO: Replace with real API integration (delete with src/preview/).
 *        - Part A numbers (subscriptions / products) are small illustrative values for the layout.
 *        - Reference "today" is 2026-11-28.
 * @used-by features/dashboard-home/api/dashboard.api.ts (only when PREVIEW_DATA_ENABLED)
 */
import type { DashboardApi } from "@/features/dashboard-home/api/dashboard.api"
import type { DashboardSummary } from "@/features/dashboard-home/types/dashboard.types"
import { PREVIEW_ORDERS } from "@/preview/data/orders.data"
import { previewDelay } from "@/preview/preview-helpers"

const TODAY = "2026-11-28"
const SOON = "2026-12-02" // "approaching" window for preview purposes

function buildSummary(): DashboardSummary {
  const orders = PREVIEW_ORDERS
  const count = (predicate: (o: (typeof orders)[number]) => boolean) => orders.filter(predicate).length
  const byCreated = [...orders].sort((a, b) => (a.created_at < b.created_at ? 1 : -1))

  return {
    stats: {
      total_orders: orders.length,
      new_orders: count((o) => o.status === "pending"),
      preparing_orders: count((o) => o.status === "preparing"),
      new_shipping_orders: count((o) => o.order_type === "shipping" && o.status === "pending"),
      new_event_orders: count((o) => o.order_type === "event" && o.status === "pending"),
      awaiting_payment_orders: count((o) => o.status === "awaiting_payment"),
      active_subscriptions: 12, // Part A — illustrative
      out_of_stock_products: 2, // Part A — illustrative
    },
    attention: {
      pending_review: count((o) => o.status === "pending"),
      payment_deadline_soon: count((o) => o.status === "awaiting_payment" && !!o.payment_deadline),
      due_today: count((o) => o.delivery_date === TODAY),
      prepare_start_soon: count(
        (o) => o.is_scheduled && !!o.prepare_start_date && o.prepare_start_date >= TODAY && o.prepare_start_date <= SOON
      ),
      out_of_stock_products: 2,
    },
    recent_orders: byCreated.slice(0, 5).map((o) => ({
      id: o.id,
      order_number: o.order_number,
      customer_name: o.customer_name,
      grandma_name: o.grandma_name,
      order_type: o.order_type,
      is_scheduled: o.is_scheduled,
      is_gift: o.is_gift,
      status: o.status,
      created_at: o.created_at,
    })),
    upcoming_deliveries: [
      ...orders
        .filter((o) => !["delivered", "cancelled", "rejected"].includes(o.status))
        .map((o) => {
          const date = o.event?.event_date ?? o.shipping?.preferred_shipping_date ?? o.delivery_date
          const dateKind = o.event ? "event" : o.shipping ? "shipping" : "delivery"
          return date && date >= TODAY
            ? {
                kind: "order" as const,
                id: o.id,
                reference: o.order_number,
                date_kind: dateKind as "event" | "shipping" | "delivery",
                date,
                order_type: o.order_type,
                customer_name: o.customer_name,
              }
            : null
        })
        .filter((item) => item !== null),
      // Part A — one subscription delivery to show how the contract mixes both sources.
      { kind: "subscription_delivery" as const, id: "sd-7", reference: "SUB-0007", date_kind: "delivery" as const, date: "2026-11-30" },
    ].sort((a, b) => (a.date < b.date ? -1 : 1)),
  }
}

export const dashboardPreviewApi: DashboardApi = {
  summary(signal) {
    return previewDelay(buildSummary(), signal)
  },
}
