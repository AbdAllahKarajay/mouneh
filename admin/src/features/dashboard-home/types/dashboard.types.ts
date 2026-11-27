/**
 * @types dashboard
 * @feature dashboard-home
 * @purpose Dashboard Summary API contract (plan §11.5, Contract 7): one response with every
 *          number the home page shows, so the UI never computes conflicting totals.
 * @rules PROPOSED (docs/api-contracts/dashboard.md). Subscriptions and products are owned by
 *        Part A: their numbers are `null` until the Backend / Part A provide them.
 * @spec concept.md §11.1 · IMPLEMENTATION_PLAN §11
 * @used-by dashboard.api.ts, DashboardHomePage
 */
import type { ID, ISODate, ISODateTime } from "@/shared/types/common"
import type { OrderStatus, OrderType } from "@/shared/order-display/order-enums"

export type DashboardStats = {
  total_orders: number
  /** Orders waiting for admin review (pending). */
  new_orders: number
  preparing_orders: number
  new_shipping_orders: number
  new_event_orders: number
  awaiting_payment_orders: number
  /** Part A (subscriptions). */
  active_subscriptions: number | null
  /** Part A (products). */
  out_of_stock_products: number | null
}

export type DashboardAttention = {
  pending_review: number
  payment_deadline_soon: number
  due_today: number
  prepare_start_soon: number
  /** Part A (products). */
  out_of_stock_products: number | null
}

export type DashboardRecentOrder = {
  id: ID
  order_number: string
  customer_name: string
  grandma_name: string
  order_type: OrderType
  is_scheduled: boolean
  is_gift: boolean
  status: OrderStatus
  created_at: ISODateTime
}

export type UpcomingDelivery = {
  /** Orders are Part B; subscription deliveries come from Part A via this contract. */
  kind: "order" | "subscription_delivery"
  id: ID
  /** Order number or subscription reference. */
  reference: string
  /** Which date this is: delivery, preferred shipping date, or event date. */
  date_kind: "delivery" | "shipping" | "event"
  date: ISODate
  order_type?: OrderType
  customer_name?: string
}

export type DashboardSummary = {
  stats: DashboardStats
  attention: DashboardAttention
  recent_orders: DashboardRecentOrder[]
  upcoming_deliveries: UpcomingDelivery[]
}
