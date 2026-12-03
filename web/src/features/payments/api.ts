import { request, type Body } from "@/api/contract"

type PaymentInput = Pick<Body<"createPayment">, "payment_method_id"> & (
  { order_id: string; subscription_id?: never } | { subscription_id: string; order_id?: never }
)

export function createPayment(data: PaymentInput) {
  return request<"createPayment">("post", "/payments", { data, authenticated: true })
}

export function getPayment(paymentId: string, signal?: AbortSignal) {
  return request<"getPayment">("get", `/payments/${encodeURIComponent(paymentId)}`, { signal, authenticated: true })
}
