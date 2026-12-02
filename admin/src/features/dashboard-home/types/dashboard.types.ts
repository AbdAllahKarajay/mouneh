/**
 * @types dashboard
 * @feature dashboard-home
 * @purpose Home page models, mapped from the Swagger `Dashboard` (GET /admin/dashboard) by
 *          dashboard.api.ts so the page never sees the raw response.
 * @rules - Every number comes from the Backend; the UI never aggregates.
 *        - Blocks are shown per permission (concept §14): stats ← dashboard.view_stats,
 *          follow-up lists ← dashboard.view_attention_orders, upcoming ← dashboard.view_upcoming_deliveries.
 * @spec concept.md §14 · swagger Dashboard, DashboardStats, UpcomingDelivery
 * @used-by dashboard.api.ts, DashboardHomePage
 */
import type { ApiSchema } from "@/shared/types/api"
import type { ID, ISODate, ISODateTime } from "@/shared/types/common"
import type { OrderStatus, OrderType, PaymentStatus } from "@/shared/order-display/order-enums"

/** The Swagger marks every block required, but the Backend omits the ones the admin may not see. */
export type RawDashboard = Partial<ApiSchema<"Dashboard">>

export type DashboardStats = ApiSchema<"DashboardStats">

export type DashboardOrder = {
  id: ID
  customer_name: string | null
  grandma_name: string
  order_type: OrderType
  is_scheduled: boolean
  is_gift: boolean
  status: OrderStatus
  payment_status: PaymentStatus
  delivery_date: ISODate | null
  created_at: ISODateTime
}

export type DashboardUpcoming =
  | { kind: "order"; date: ISODate; order: DashboardOrder }
  | { kind: "subscription_delivery"; date: ISODate; deliveryId: ID; subscriptionId: ID }

export type DashboardSummary = {
  stats: DashboardStats | null
  attention: {
    pending_review: DashboardOrder[]
    delivering_today: DashboardOrder[]
    preparation_starting_soon: DashboardOrder[]
  } | null
  latest_orders: DashboardOrder[] | null
  upcoming: DashboardUpcoming[] | null
}
