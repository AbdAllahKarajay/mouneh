import { request, type Body } from "@/api/contract"

export function createOrderItemReviews(orderId: string, data: Body<"createOrderItemReviews">) {
  return request<"createOrderItemReviews">("post", `/orders/${encodeURIComponent(orderId)}/reviews`, { data, authenticated: true })
}
