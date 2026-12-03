import { http, HttpResponse, type PathParams } from "msw"
import type { Schemas } from "@/api/contract"
import { mockAccount } from "./auth"
import { notifications } from "./account"
import { methods, missing, mockError, nextId, orders, payments, subscriptions, timestamp, unauthorized } from "./support"

export const paymentHandlers = [
  http.post<PathParams, Schemas["CreatePaymentRequest"]>("/api/v1/payments", async ({ request }) => {
    const account = mockAccount(request)
    if (!account) return unauthorized()
    const { order_id, subscription_id, payment_method_id } = await request.json()
    if (Boolean(order_id) === Boolean(subscription_id)) return mockError(422, "ORDER_VALIDATION_FAILED", "حدّد طلباً أو اشتراكاً.", "order_id")
    const orderEntry = order_id ? orders.get(order_id) : undefined
    const order = orderEntry?.order
    const subscription = subscription_id ? subscriptions.get(subscription_id) : undefined
    if ((order_id && orderEntry?.customerId !== account.user.id) || (subscription_id && subscription?.customer_id !== account.user.id)) return missing()
    if ((order && (order.status !== "pending" || order.payment_status !== "unpaid")) ||
      (subscription && (subscription.status !== "pending_payment" || (subscription.payment_deadline && Date.parse(subscription.payment_deadline) <= Date.now())))) {
      return mockError(409, "INVALID_TRANSITION", "الطلب أو الاشتراك غير متاح للدفع.")
    }
    const method = methods.find(({ id, type, is_active }) => id === payment_method_id && type === "electronic" && is_active)
    if (!method) return mockError(422, "ORDER_VALIDATION_FAILED", "اختر طريقة دفع إلكترونية.", "payment_method_id")
    const existing = (order?.payment_transactions ?? subscription?.payment_transactions)?.find(({ status }) => status !== "failed")
    if (existing) return mockError(409, "INVALID_TRANSITION", "توجد معاملة دفع لهذه العملية.")
    const now = timestamp()
    const transaction: Schemas["PaymentTransaction"] = {
      id: nextId(), order_id, subscription_id, payment_method_id,
      amount: order?.total_amount ?? subscription?.total_price ?? 0, status: "pending", created_at: now, updated_at: now,
    }
    payments.set(transaction.id, { customerId: account.user.id, payment: transaction })
    if (order) order.payment_transactions.push(transaction)
    if (subscription) subscription.payment_transactions = [...(subscription.payment_transactions ?? []), transaction]
    return HttpResponse.json<Schemas["PaymentInitiation"]>({ transaction, payment_url: null, gateway_action: null }, { status: 201 })
  }),
  http.get<{ paymentId: string }>("/api/v1/payments/:paymentId", ({ request, params }) => {
    const account = mockAccount(request)
    if (!account) return unauthorized()
    const entry = payments.get(params.paymentId)
    if (entry?.customerId !== account.user.id) return missing()
    const payment = entry.payment
    // Simulate eventual confirmation in development without a gateway or client callback.
    if (payment.status === "pending" && Date.now() - Date.parse(payment.created_at) >= 8_000) {
      const order = payment.order_id ? orders.get(payment.order_id)?.order : undefined
      const subscription = payment.subscription_id ? subscriptions.get(payment.subscription_id) : undefined
      const now = timestamp()
      const mockFailure = /فشل/.test(order?.shipping?.recipient_city ?? "")
      payment.status = mockFailure || order?.status === "cancelled" || subscription?.status === "cancelled" ? "failed" : "succeeded"
      if (mockFailure) payment.failure_reason = "تعذّرت عملية الدفع التجريبية."
      payment.updated_at = now
      if (payment.status === "succeeded") {
        if (order) {
          order.status = "confirmed"
          order.payment_status = "paid"
          Object.assign(order, { can_cancel: false, updated_at: now })
          order.timeline.push({ id: nextId(), status: "confirmed", changed_by: null, changed_at: now })
        }
        if (subscription) {
          subscription.status = "active"
          subscription.updated_at = now
          const spacing = subscription.plan.plan_type === "weekly" ? 7 : 90
          subscription.deliveries = Array.from({ length: subscription.plan.deliveries_count }, (_, index) => {
            const date = new Date(subscription.start_date + "T00:00:00Z")
            date.setUTCDate(date.getUTCDate() + index * spacing)
            return { id: nextId(), subscription_id: subscription.id, delivery_date: date.toISOString().slice(0, 10), status: "scheduled" }
          })
          Object.assign(subscription, { deliveries_done: 0, deliveries_remaining: subscription.deliveries.length })
        }
        const list = notifications.get(account.user.id) ?? []
        notifications.set(account.user.id, [{
          id: nextId(), type: order ? "order_status_changed" : "subscription_activated", status: "unread", created_at: now,
          message: order ? "تم تأكيد طلبك." : "تم تفعيل اشتراكك.", order_id: order?.id, subscription_id: subscription?.id,
        }, ...list])
      }
    }
    return HttpResponse.json(payment)
  }),
]
