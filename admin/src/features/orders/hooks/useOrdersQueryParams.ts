/**
 * @hook useOrdersQueryParams
 * @feature orders
 * @purpose The unified orders table state (filters, sort, page, limit) in the URL, so it survives
 *          reloads, can be shared, and supports Contract C5 (`?customer=ID` → API `customer_id`).
 * @data URL search params ↔ typed OrdersQuery (Swagger GET /admin/orders).
 * @rules - Only the Swagger filters exist (no free-text search: §12 Q5).
 *        - URL names are stable public names; API names come from the Swagger.
 * @uses useListParams
 * @used-by useOrders, OrdersFilters, quick-views
 */
import type { OrdersQuery, OrdersSort } from "@/features/orders/types/order-api.types"
import { ORDER_STATUSES, ORDER_TYPES, PAYMENT_STATUSES } from "@/features/orders/types/order.types"
import { DEFAULT_LIMIT, useListParams, type ListSpec } from "@/shared/hooks/useListParams"
import { parseBool, parseDate, parseId, parseOneOf } from "@/shared/lib/url/param-parsers"

export const ORDERS_SORTS: readonly OrdersSort[] = ["created_at_desc", "created_at_asc", "delivery_date", "prepare_start_date"]
const DEFAULT_SORT: OrdersSort = "created_at_desc"

/** Dropped from query keys (same values the URL leaves out). */
export const ORDERS_DEFAULTS: Partial<OrdersQuery> = { page: 1, limit: DEFAULT_LIMIT, sort: DEFAULT_SORT }

type OrdersFilters = Omit<OrdersQuery, "page" | "limit">
export type OrdersFilterUpdate = Partial<OrdersFilters>

const SPEC: ListSpec<OrdersFilters> = {
  filters: {
    customer_id: { param: "customer", parse: parseId },
    grandma_id: { param: "grandma", parse: parseId },
    order_type: { param: "type", parse: parseOneOf(ORDER_TYPES) },
    status: { param: "status", parse: parseOneOf(ORDER_STATUSES) },
    payment_status: { param: "payment", parse: parseOneOf(PAYMENT_STATUSES) },
    is_scheduled: { param: "scheduled", parse: parseBool },
    is_gift: { param: "gift", parse: parseBool },
    date_from: { param: "from", parse: parseDate },
    date_to: { param: "to", parse: parseDate },
    sort: { param: "sort", parse: parseOneOf(ORDERS_SORTS), default: DEFAULT_SORT, isControl: true },
  },
}

export function useOrdersQueryParams() {
  return useListParams<OrdersFilters>(SPEC)
}
