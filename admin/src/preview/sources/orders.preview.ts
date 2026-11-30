/**
 * @source ordersPreviewTransport
 * @feature preview (TEMPORARY)
 * @purpose Serves PREVIEW_ORDERS through the same raw transport interface as the real orders
 *          HTTP calls (Swagger shapes), so the mapping, table, filters and details can be
 *          previewed without a Backend.
 * @rules - TODO: Replace with real API integration (delete with src/preview/).
 *        - Read operations only: list (filters / sort / paging applied here, like the Backend)
 *          and details. Actions are NOT simulated: they fail with a clear "not available in
 *          preview" message (no fake status transitions or payments).
 * @used-by features/orders/api/orders.api.ts (only when PREVIEW_DATA_ENABLED)
 */
import type { OrdersTransport } from "@/features/orders/api/orders.api"
import type { OrdersQuery, RawOrder } from "@/features/orders/types/order-api.types"
import { PREVIEW_GRANDMAS, PREVIEW_ORDERS } from "@/preview/data/orders.data"
import { paginate, previewDelay, previewUnavailable } from "@/preview/preview-helpers"
import { ApiError } from "@/shared/lib/api/api-error"

function sortValue(order: RawOrder, sort: OrdersQuery["sort"]): string {
  if (sort === "delivery_date") return order.delivery_date ?? ""
  if (sort === "prepare_start_date") return order.prepare_start_date ?? ""
  return order.created_at
}

function filterOrders(query: OrdersQuery): RawOrder[] {
  const rows = PREVIEW_ORDERS.filter((order) => {
    const created = order.created_at.slice(0, 10)
    return (
      (!query.customer_id || order.customer?.id === query.customer_id) &&
      (!query.order_type || order.order_type === query.order_type) &&
      (!query.status || order.status === query.status) &&
      (!query.payment_status || order.payment_status === query.payment_status) &&
      (!query.grandma_id || order.grandma.id === query.grandma_id) &&
      (query.is_scheduled === undefined || order.is_scheduled === query.is_scheduled) &&
      (query.is_gift === undefined || order.is_gift === query.is_gift) &&
      (!query.date_from || created >= query.date_from) &&
      (!query.date_to || created <= query.date_to)
    )
  })
  const sort = query.sort ?? "created_at_desc"
  const direction = sort === "created_at_desc" ? -1 : 1
  return [...rows].sort((a, b) => {
    const left = sortValue(a, sort)
    const right = sortValue(b, sort)
    // Empty dates last, like a typical Backend sort.
    if (!left) return 1
    if (!right) return -1
    return left < right ? -direction : left > right ? direction : 0
  })
}

export const ordersPreviewTransport: OrdersTransport = {
  list: (query, signal) => previewDelay(paginate(filterOrders(query), query.page, query.limit), signal),
  details: (orderId, signal) => {
    const order = PREVIEW_ORDERS.find((candidate) => candidate.id === orderId)
    return order ? previewDelay(order, signal) : Promise.reject(new ApiError("not_found"))
  },
  approve: () => previewUnavailable(),
  reject: () => previewUnavailable(),
  updateStatus: () => previewUnavailable(),
  cancel: () => previewUnavailable(),
  shipment: () => previewUnavailable(),
  update: () => previewUnavailable(),
  refund: () => previewUnavailable(),
  grandmas: (signal) =>
    previewDelay(
      paginate(
        PREVIEW_GRANDMAS.map((g) => ({ id: g.id, name: g.name, status: "active" as const, is_grandma_of_month: false })),
        1,
        100
      ),
      signal
    ),
}
