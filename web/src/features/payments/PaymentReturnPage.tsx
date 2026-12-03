/**
 * @page PaymentReturnPage
 * @purpose Check the gateway return transaction through the authenticated payment API.
 * @spec GET /payments/{paymentId}; the backend appends payment_id to PAYMENT_RETURN_URL.
 */
import { useEffect } from "react"
import { useQueryClient } from "@tanstack/react-query"
import { Link, useSearchParams } from "react-router-dom"
import { Container } from "@/components/shared/Container"
import { Button } from "@/components/ui/button"
import { queryKeys } from "@/shared/api"
import { useAuthStore } from "@/shared/auth/auth-store"
import { FormAlert } from "@/shared/ui/feedback"
import { QueryGate } from "@/shared/ui/QueryGate"
import { usePaymentStatus } from "./usePaymentStatus"

const messages = {
  pending: "معاملة الدفع قيد الانتظار. سيتم تحديث الحالة عند وصول نتيجة الدفع.",
  succeeded: "تم تأكيد الدفع.",
  failed: "تعذّر إتمام الدفع. يمكنك إعادة المحاولة من تفاصيل الطلب أو الاشتراك.",
}

export function PaymentReturnPage() {
  const [params] = useSearchParams()
  const paymentId = params.get("payment_id")?.trim()
  const payment = usePaymentStatus(paymentId, true)
  const transaction = payment.data
  const client = useQueryClient()
  const userId = useAuthStore((state) => state.user?.id)
  const detailPath = transaction?.order_id
    ? "/account/orders/" + encodeURIComponent(transaction.order_id)
    : transaction?.subscription_id
      ? "/account/subscriptions/" + encodeURIComponent(transaction.subscription_id)
      : null

  useEffect(() => {
    if (!transaction || transaction.status === "pending") return
    if (transaction.order_id) void client.invalidateQueries({ queryKey: queryKeys.orders.all(userId) })
    if (transaction.subscription_id) void client.invalidateQueries({ queryKey: queryKeys.subscriptions.all(userId) })
  }, [client, transaction, userId])

  return (
    <Container className="max-w-[560px] space-y-5 py-12">
      <h1 className="text-3xl font-bold text-brand-burgundy">حالة الدفع الإلكتروني</h1>
      {paymentId ? (
        <QueryGate queries={[payment]}>
          {() => transaction && <p role="status">{messages[transaction.status]}</p>}
        </QueryGate>
      ) : <FormAlert>رابط العودة لا يحتوي على معرّف الدفع.</FormAlert>}
      <Button asChild variant="outline">
        <Link to={detailPath ?? "/account"}>{detailPath ? "عرض التفاصيل" : "العودة إلى حسابي"}</Link>
      </Button>
    </Container>
  )
}
