import { request, type Body, type Query, type Result } from "@/api/contract"
import { getProduct } from "@/features/products/api"
import { createOrderItemReviews } from "@/features/reviews/api"

export type StatusGroup = NonNullable<Query<"listMyOrders">["status_group"]> | "all"

export function listMyOrders(params?: Query<"listMyOrders">, signal?: AbortSignal) {
  return request<"listMyOrders">("get", "/orders", { params, signal, authenticated: true })
}

export function createOrder(data: Body<"createOrder">) {
  return request<"createOrder">("post", "/orders", { data, authenticated: true })
}

export function getMyOrder(orderId: string, signal?: AbortSignal) {
  return request<"getMyOrder">("get", `/orders/${encodeURIComponent(orderId)}`, { signal, authenticated: true })
}

export function cancelMyOrder(orderId: string, data?: Body<"cancelMyOrder">) {
  return request<"cancelMyOrder">("post", `/orders/${encodeURIComponent(orderId)}/cancel`, { data, authenticated: true })
}

export const ordersApi = {
  list: (status: StatusGroup, page: number, limit: number, signal?: AbortSignal) =>
    listMyOrders({ status_group: status === "all" ? undefined : status, page, limit }, signal),
  get: getMyOrder,
  cancel: (id: Result<"getMyOrder">["id"], reason?: string) => cancelMyOrder(id, reason ? { reason } : {}),
  review: createOrderItemReviews,
  product: getProduct,
}
