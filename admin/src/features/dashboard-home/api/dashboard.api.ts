/**
 * @service dashboardApi
 * @feature dashboard-home
 * @purpose Loads the home page data from GET /admin/dashboard and maps it to the page models.
 * @data Swagger `Dashboard` → DashboardSummary.
 * @rules - No UI logic; no local aggregation of numbers from several endpoints.
 *        - The Backend returns the blocks the admin may see; the page also gates them by
 *          permission (concept §14).
 * @uses apiRequest
 * @source  ENDPOINT_SOURCES["GET /admin/dashboard"]: "mock" until the Backend ships it (dev data only;
 *          a production build shows "not available yet").
 * @used-by useDashboardSummary
 */
import type {
  DashboardOrder,
  DashboardSummary,
  DashboardUpcoming,
  RawDashboard,
} from "@/features/dashboard-home/types/dashboard.types"
import { apiRequest } from "@/shared/lib/api/api-client"
import { ApiError } from "@/shared/lib/api/api-error"
import { ENDPOINT_SOURCES } from "@/shared/lib/api/endpoint-sources"
import type { ApiSchema } from "@/shared/types/api"

const DASHBOARD_ENDPOINT = "/admin/dashboard"

const dashboardHttpTransport = {
  get: (signal?: AbortSignal) => apiRequest<RawDashboard>({ method: "GET", url: DASHBOARD_ENDPOINT, signal }),
}

export type DashboardTransport = typeof dashboardHttpTransport

async function getTransport(): Promise<DashboardTransport> {
  if (ENDPOINT_SOURCES["GET /admin/dashboard"] === "api") return dashboardHttpTransport
  if (import.meta.env.DEV) return (await import("@/preview/sources/dashboard.preview")).dashboardPreviewTransport
  throw new ApiError("not_ready")
}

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
    const raw = await (await getTransport()).get(signal)
    return {
      stats: raw.stats,
      attention: {
        pending_review: (raw.needs_attention.pending_review ?? []).map(toOrder),
        delivering_today: (raw.needs_attention.delivering_today ?? []).map(toOrder),
        preparation_starting_soon: (raw.needs_attention.preparation_starting_soon ?? []).map(toOrder),
      },
      latest_orders: raw.latest_orders.map(toOrder),
      upcoming: raw.upcoming_deliveries.map(toUpcoming).filter((item): item is DashboardUpcoming => item !== null),
    }
  },
}
