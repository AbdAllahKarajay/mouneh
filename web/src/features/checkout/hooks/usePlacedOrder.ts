/**
 * @hook usePlacedOrder
 * @feature checkout
 * @purpose After POST /orders: opens the hosted payment session and follows the result reported by the backend.
 * @data POST /payments (201 start or 200 resume), then GET /payments/{id} while pending.
 * @rules - Cash orders need no payment → "confirmed" (Figma popup).
 *        - A hosted URL opens the gateway. The mock gateway returns null, so the dialog keeps polling.
 *        - Keep the in-flight request across the StrictMode effect replay.
 *        - A conflict or uncertain response triggers a read of the order before allowing another attempt.
 * @used-by OrderPlacedDialog
 * @spec swagger createPayment, getPayment
 */
import { useCallback, useEffect, useRef, useState } from "react"
import { useQueryClient } from "@tanstack/react-query"
import { queryKeys, toApiError } from "@/shared/api"
import { useAuth } from "@/shared/auth"
import type { Id, PaymentMethod } from "@/shared/types/api"
import { checkoutApi } from "../api"
import { openHostedPayment, paymentErrorMessage } from "@/features/payments/api"
import { usePaymentStatus } from "@/features/payments/usePaymentStatus"

export type PlacedStatus = "confirmed" | "starting" | "pending" | "failed"

type Start = { state: "starting" } | { state: "failed"; message: string }
  | { state: "started"; paymentId: Id; paymentMethodId: Id; message?: string } | { state: "paid" }

async function stateOfOrder(orderId: Id, message: string): Promise<Start> {
  try {
    const order = await checkoutApi.order(orderId)
    if (order.payment_status === "paid") return { state: "paid" }
    const pending = order.payment_transactions.find((transaction) => transaction.status === "pending")
    if (pending) return { state: "started", paymentId: pending.id, paymentMethodId: pending.payment_method_id, message }
  } catch {
    // Keep the initiation error if the status lookup is also unavailable.
  }
  return { state: "failed", message }
}

export function usePlacedOrder(orderId: Id, method: PaymentMethod) {
  const client = useQueryClient()
  const { user } = useAuth()
  const electronic = method.type === "electronic"
  const methodId = String(method.id)
  const [start, setStart] = useState<Start>({ state: "starting" })
  const startedFor = useRef<Id | null>(null)
  const starting = useRef(false)
  const active = useRef(false)

  const begin = useCallback(async (paymentMethodId: Id) => {
    if (starting.current) return
    starting.current = true
    setStart({ state: "starting" })
    try {
      const initiation = await checkoutApi.startPayment(orderId, paymentMethodId)
      const { id, payment_method_id } = initiation.transaction
      setStart({ state: "started", paymentId: id, paymentMethodId: payment_method_id })
      if (active.current) openHostedPayment(initiation)
    } catch (err) {
      const { status } = toApiError(err)
      const message = paymentErrorMessage(err)
      setStart(status === 409 || status === 0 || status >= 500
        ? await stateOfOrder(orderId, message)
        : { state: "failed", message })
    } finally {
      starting.current = false
    }
  }, [orderId])

  useEffect(() => {
    active.current = true
    return () => { active.current = false }
  }, [])

  useEffect(() => {
    if (!electronic || startedFor.current === orderId) return
    startedFor.current = orderId
    void begin(methodId)
  }, [electronic, orderId, methodId, begin])

  const paymentId = start.state === "started" ? start.paymentId : null
  const payment = usePaymentStatus(paymentId ?? undefined, paymentId !== null)

  let status: PlacedStatus = "starting"
  if (!electronic || start.state === "paid" || payment.data?.status === "succeeded") status = "confirmed"
  else if (start.state === "failed" || payment.data?.status === "failed") status = "failed"
  else if (start.state === "started") status = "pending"

  // A finished payment changed the order (pending → confirmed / paid).
  const settled = electronic && (status === "confirmed" || status === "failed")
  useEffect(() => {
    if (settled) void client.invalidateQueries({ queryKey: queryKeys.orders.all(user?.id) })
  }, [settled, client, user?.id])

  const retry = () => {
    void begin(status === "pending" && start.state === "started" ? start.paymentMethodId : methodId)
  }
  const message = "message" in start ? start.message : undefined
  return { status, retry, message }
}
