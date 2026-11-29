/**
 * @config ORDER_QUICK_VIEWS
 * @feature orders
 * @purpose The four filtered views of concept §15 (scheduled, event, shipping, gift) as saved
 *          filters on the single orders table — not separate pages or data.
 * @rules - A view only sets filters (Swagger query params) and a sort; picking one replaces the
 *          other view filters and keeps the rest (status, payment, grandma, dates, customer).
 *        - Gift and scheduled are flags (`is_gift`, `is_scheduled`), never order types.
 * @used-by OrdersViewsNav
 */
import type { OrdersFilterUpdate } from "@/features/orders/hooks/useOrdersQueryParams"
import type { OrdersQuery, OrdersSort } from "@/features/orders/types/order-api.types"

export type OrdersQuickViewId = "all" | "scheduled" | "event" | "shipping" | "gift"

type QuickView = {
  id: OrdersQuickViewId
  filters: Pick<OrdersFilterUpdate, "order_type" | "is_scheduled" | "is_gift">
  sort?: OrdersSort
}

const CLEAR = { order_type: undefined, is_scheduled: undefined, is_gift: undefined } as const

export const ORDER_QUICK_VIEWS: readonly QuickView[] = [
  { id: "all", filters: CLEAR },
  { id: "scheduled", filters: { ...CLEAR, is_scheduled: true }, sort: "prepare_start_date" },
  { id: "event", filters: { ...CLEAR, order_type: "event" }, sort: "delivery_date" },
  { id: "shipping", filters: { ...CLEAR, order_type: "shipping" } },
  { id: "gift", filters: { ...CLEAR, is_gift: true } },
]

/** The view matching the current query, or null when the view filters are a custom mix. */
export function currentQuickView(query: OrdersQuery): OrdersQuickViewId | null {
  const match = ORDER_QUICK_VIEWS.find(
    (view) =>
      view.filters.order_type === query.order_type &&
      view.filters.is_scheduled === query.is_scheduled &&
      view.filters.is_gift === query.is_gift
  )
  return match?.id ?? null
}
