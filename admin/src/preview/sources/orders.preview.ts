/**
 * @source ordersPreviewApi, ordersLookupsPreviewApi
 * @feature preview (TEMPORARY)
 * @purpose Serve PREVIEW_ORDERS through the same interface as the real orders API service, so
 *          the table, filters, filtered views and details can be previewed without a Backend.
 * @rules - TODO: Replace with real API integration (delete with src/preview/).
 *        - Read operations only: list (filters / search / sort / paging applied here, like the
 *          Backend would) and details. Order actions are NOT simulated: they fail with a clear
 *          "not available in preview" message (no fake status transitions or payments).
 * @used-by features/orders/api/orders.api.ts, orders-lookups.api.ts (only when PREVIEW_DATA_ENABLED)
 */
import type { OrdersLookupsApi } from "@/features/orders/api/orders-lookups.api"
import type { OrdersApi } from "@/features/orders/api/orders.api"
import type { OrderListItem, OrdersQuery } from "@/features/orders/types/order-api.types"
import { PREVIEW_ORDERS } from "@/preview/data/orders.data"
import { PREVIEW_COMPANIES } from "@/preview/data/settings.data"
import { matchesText, paginate, previewDelay, previewUnavailable } from "@/preview/preview-helpers"
import { ApiError } from "@/shared/lib/api/api-error"

function filterOrders(query: OrdersQuery): OrderListItem[] {
  const rows = PREVIEW_ORDERS.filter((order) => {
    const created = order.created_at.slice(0, 10)
    return (
      matchesText([order.order_number, order.customer_name], query.search) &&
      (!query.customer_id || order.customer_id === query.customer_id) &&
      (!query.order_type || order.order_type === query.order_type) &&
      (!query.status || order.status === query.status) &&
      (!query.payment_status || order.payment_status === query.payment_status) &&
      (!query.grandma_id || order.grandma_id === query.grandma_id) &&
      (query.is_scheduled === undefined || order.is_scheduled === query.is_scheduled) &&
      (query.is_gift === undefined || order.is_gift === query.is_gift) &&
      (!query.date_from || created >= query.date_from) &&
      (!query.date_to || created <= query.date_to)
    )
  })
  const field = query.sort_by ?? "created_at"
  const direction = query.sort_dir === "asc" ? 1 : -1
  return [...rows].sort((a, b) => {
    const left = a[field] ?? ""
    const right = b[field] ?? ""
    // Empty dates last, like a typical Backend sort.
    if (!left) return 1
    if (!right) return -1
    return left < right ? -direction : left > right ? direction : 0
  })
}

export const ordersPreviewApi: OrdersApi = {
  list(query, signal) {
    return previewDelay(paginate(filterOrders(query), query.page, query.limit), signal)
  },
  details(orderId, signal) {
    const order = PREVIEW_ORDERS.find((candidate) => candidate.id === orderId)
    if (!order) return Promise.reject(new ApiError("not_found"))
    return previewDelay(order, signal)
  },
  approve: () => previewUnavailable(),
  reject: () => previewUnavailable(),
  updateStatus: () => previewUnavailable(),
  ship: () => previewUnavailable(),
  cancel: () => previewUnavailable(),
}

export const ordersLookupsPreviewApi: OrdersLookupsApi = {
  activeShippingCompanies(signal) {
    return previewDelay(paginate(PREVIEW_COMPANIES.filter((c) => c.active), 1, 100), signal)
  },
}
