/**
 * @config ORDER_VIEWS
 * @feature orders
 * @purpose Filtered views of the same Orders domain (ADM-22, plan §9): each view is only a
 *          fixed filter + default sort + column set over the unified orders table.
 * @rules - One API (ordersApi.list), one table, one status flow: no duplicated data or logic.
 *        - Gift and scheduled are flags (`is_gift`, `is_scheduled`), never order types.
 * @used-by OrdersPage, OrdersViewsNav, part-b-routes.tsx
 */
import { ROUTES } from "@/app/router/paths"
import { ordersLabels } from "@/features/orders/labels"
import type { OrderColumnId } from "@/features/orders/components/orders-columns"
import type { OrdersQuery, OrdersSortField } from "@/features/orders/types/order-api.types"
import type { SortDirection } from "@/shared/types/pagination"

export type OrdersViewId = "all" | "scheduled" | "events" | "shipping" | "gifts"

export type OrdersView = {
  id: OrdersViewId
  label: string
  route: string
  /** Filters applied by the view itself (not editable, not written to the URL). */
  fixed: Partial<OrdersQuery>
  defaultSort?: { by: OrdersSortField; dir: SortDirection }
  columns: OrderColumnId[]
  emptyTitle?: string
}

const v = ordersLabels.views

export const ORDER_VIEWS: Record<OrdersViewId, OrdersView> = {
  all: {
    id: "all",
    label: v.all,
    route: ROUTES.orders,
    fixed: {},
    columns: [
      "orderNumber", "customer", "grandma", "type", "scheduled", "gift",
      "createdAt", "deliveryDate", "payment", "status", "actions",
    ],
  },
  scheduled: {
    id: "scheduled",
    label: v.scheduled,
    route: ROUTES.ordersScheduled,
    fixed: { is_scheduled: true },
    defaultSort: { by: "prepare_start_date", dir: "asc" },
    columns: [
      "orderNumber", "customer", "grandma", "items", "prepareStartDate", "deliveryDate", "status", "actions",
    ],
    emptyTitle: v.emptyTitle.scheduled,
  },
  events: {
    id: "events",
    label: v.events,
    route: ROUTES.events,
    fixed: { order_type: "event" },
    columns: [
      "orderNumber", "customer", "eventType", "eventDate", "eventTime", "peopleCount",
      "deliveryDate", "payment", "status", "actions",
    ],
    emptyTitle: v.emptyTitle.events,
  },
  shipping: {
    id: "shipping",
    label: v.shipping,
    route: ROUTES.ordersShipping,
    fixed: { order_type: "shipping" },
    columns: [
      "orderNumber", "customer", "country", "recipient", "preferredShippingDate",
      "shippingCompany", "trackingNumber", "payment", "status", "actions",
    ],
    emptyTitle: v.emptyTitle.shipping,
  },
  gifts: {
    id: "gifts",
    label: v.gifts,
    route: ROUTES.ordersGifts,
    fixed: { is_gift: true },
    columns: [
      "orderNumber", "type", "sender", "recipient", "packaging", "cardMessage", "deliveryDate", "status", "actions",
    ],
    emptyTitle: v.emptyTitle.gifts,
  },
}
