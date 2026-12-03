import { request, type Body } from "@/api/contract"
import { toApiError } from "@/shared/api"
import type { PaymentInitiation } from "@/shared/types/api"

type PaymentInput = Pick<Body<"createPayment">, "payment_method_id"> & (
  { order_id: string; subscription_id?: never } | { subscription_id: string; order_id?: never }
)

export function createPayment(data: PaymentInput) {
  return request<"createPayment">("post", "/payments", { data, authenticated: true })
}

export function getPayment(paymentId: string, signal?: AbortSignal) {
  return request<"getPayment">("get", `/payments/${encodeURIComponent(paymentId)}`, { signal, authenticated: true })
}

export function openHostedPayment({ payment_url, gateway_action, transaction }: PaymentInitiation) {
  if (transaction.status !== "pending") return

  for (const candidate of [payment_url, gateway_action?.payment_url]) {
    if (!candidate) continue
    let url: URL
    try {
      url = new URL(candidate)
    } catch {
      continue
    }
    if (url.protocol !== "https:") continue
    window.location.assign(url.href)
    return
  }
}

export function paymentErrorMessage(error: unknown) {
  const { status, message } = toApiError(error)
  if (status === 409) return "تعذّر بدء الدفع أو استئنافه. تحقّق من حالة الدفع قبل المحاولة مرة أخرى."
  if (status === 503) return "خدمة الدفع الإلكتروني غير متاحة حالياً. تحقّق من حالة الدفع وحاول لاحقاً."
  return /[؀-ۿ]/.test(message) ? message : "تعذّرت عملية الدفع الإلكتروني. حاول مرة أخرى."
}
