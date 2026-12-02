/**
 * @service dashboardApi
 * @feature dashboard-home
 * @purpose Loads the home page data from GET /admin/dashboard and maps it to the page models.
 * @data Swagger `Dashboard` → DashboardSummary.
 * @rules - No UI logic; no local aggregation of numbers from several endpoints.
 *        - The Backend leaves out the blocks the admin may not see (super_admin gets all):
 *          a missing block is null here, never an empty list.
 * @uses apiRequest
 * @used-by useDashboardSummary
 */
import type {
  DashboardOrder,
  DashboardSummary,
  DashboardUpcoming,
  RawDashboard,
} from "@/features/dashboard-home/types/dashboard.types"
import { apiRequest } from "@/shared/lib/api/api-client"
import type { ApiSchema } from "@/shared/types/api"

const DASHBOARD_ENDPOINT = "/admin/dashboard"

function toOrder(raw: ApiSchema<"AdminOrderSummary">): DashboardOrder {
  const customer = raw.customer ? `${raw.customer.first_name} ${raw.customer.last_name}`.trim() : ""
  return {
    id: raw.id,
    customer_name: customer || null,
    grandma_name: raw.grandma.name,
    order_type: raw.order_type,
    is_scheduled: raw.is_scheduled,
    is_gift: raw.is_gift,
    status: raw.status,
    payment_status: raw.payment_status,
    delivery_date: raw.delivery_date ?? null,
    created_at: raw.created_at,
  }
}

function toUpcoming(raw: ApiSchema<"UpcomingDelivery">): DashboardUpcoming | null {
  if (raw.kind === "order" && raw.order) return { kind: "order", date: raw.date, order: toOrder(raw.order) }
  if (raw.kind === "subscription_delivery" && raw.subscription_delivery) {
    return {
      kind: "subscription_delivery",
      date: raw.date,
      deliveryId: raw.subscription_delivery.id,
      subscriptionId: raw.subscription_delivery.subscription_id,
    }
  }
  return null
}

export const dashboardApi = {
  async summary(signal?: AbortSignal): Promise<DashboardSummary> {
    const raw = await apiRequest<RawDashboard>({ method: "GET", url: DASHBOARD_ENDPOINT, signal })
    return {
      stats: raw.stats ?? null,
      attention: raw.needs_attention
        ? {
            pending_review: (raw.needs_attention.pending_review ?? []).map(toOrder),
            delivering_today: (raw.needs_attention.delivering_today ?? []).map(toOrder),
            preparation_starting_soon: (raw.needs_attention.preparation_starting_soon ?? []).map(toOrder),
          }
        : null,
      latest_orders: raw.latest_orders ? raw.latest_orders.map(toOrder) : null,
      upcoming: raw.upcoming_deliveries
        ? raw.upcoming_deliveries.map(toUpcoming).filter((item): item is DashboardUpcoming => item !== null)
        : null,
    }
  },
}
