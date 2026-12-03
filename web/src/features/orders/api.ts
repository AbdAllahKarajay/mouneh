/**
 * @service ordersApi
 * @feature orders
 * @purpose My orders: list, details, cancel, product reviews, and product images for order items.
 * @rules OrderItem has no image in the API, so product pictures come from the public product endpoint.
 * @used-by features/orders hooks
 * @spec swagger GET /orders, /orders/{id}, POST /orders/{id}/cancel, POST /orders/{id}/reviews, GET /products/{id}
 */
import { apiRequest, type PaginatedResponse } from "@/shared/api"
import type { Id, Order, OrderReviewsInput, OrderSummary, Product, Review } from "@/shared/types/api"

export type StatusGroup = "all" | "in_progress" | "completed" | "cancelled_or_rejected"

export const ordersApi = {
  list: (status_group: StatusGroup, page: number, limit: number, signal?: AbortSignal) =>
    apiRequest<PaginatedResponse<OrderSummary>>({ url: "/orders", params: { status_group, page, limit }, signal }),
  get: (id: Id, signal?: AbortSignal) => apiRequest<Order>({ url: `/orders/${id}`, signal }),
  cancel: (id: Id, reason?: string) =>
    apiRequest<Order>({ method: "POST", url: `/orders/${id}/cancel`, data: reason ? { reason } : {} }),
  review: (id: Id, body: OrderReviewsInput) =>
    apiRequest<Review[]>({ method: "POST", url: `/orders/${id}/reviews`, data: body }),
  product: (id: Id, signal?: AbortSignal) => apiRequest<Product>({ url: `/products/${id}`, signal }),
}
