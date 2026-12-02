/**
 * @hook usePlacedOrder
 * @feature checkout
 * @purpose After POST /orders: starts the electronic payment once, redirects to the gateway, and follows its result.
 * @data POST /payments then GET /payments/{id} every 3 s while pending.
 * @returns status ("confirmed" | "starting" | "pending" | "failed"), retry
 * @rules - Cash orders need no payment → "confirmed" (Figma popup).
 *        - Contract #8: redirects only when gateway_action.payment_url is an http(s) URL; the shape is TBD (M-05, س7).
 *          Without it, the popup says the order is waiting for payment and polling shows the result.
 *        - Plain state (not useMutation): a mutation fired from an effect loses its observer under StrictMode.
 * @used-by OrderPlacedDialog
 * @spec swagger createPayment, getPayment
 */
import { useCallback, useEffect, useRef, useState } from "react"
import { useQuery } from "@tanstack/react-query"
import type { Id, PaymentInitiation, PaymentMethod } from "@/shared/types/api"
import { checkoutApi } from "../api"

export type PlacedStatus = "confirmed" | "starting" | "pending" | "failed"

type Start = { state: "starting" } | { state: "failed" } | { state: "started"; paymentId: Id }

function redirectUrl(initiation: PaymentInitiation): string | null {
  const url = initiation.gateway_action?.payment_url
  return typeof url === "string" && /^https?:\/\//.test(url) ? url : null
}

export function usePlacedOrder(orderId: Id, method: PaymentMethod) {
  const electronic = method.type === "electronic"
  const methodId = String(method.id)
  const [start, setStart] = useState<Start>({ state: "starting" })
  const startedFor = useRef<Id | null>(null) // one transaction per order, also under StrictMode

  const begin = useCallback(async () => {
    try {
      const initiation = await checkoutApi.startPayment(String(orderId), methodId)
      setStart({ state: "started", paymentId: String(initiation.transaction.id) })
      const url = redirectUrl(initiation)
      if (url) window.location.assign(url)
    } catch {
      setStart({ state: "failed" })
    }
  }, [orderId, methodId])

  useEffect(() => {
    if (!electronic || startedFor.current === orderId) return
    startedFor.current = orderId
    void begin()
  }, [electronic, orderId, begin])

  const paymentId = start.state === "started" ? start.paymentId : null
  const payment = useQuery({
    queryKey: ["checkout", "payment", paymentId],
    queryFn: () => checkoutApi.payment(paymentId ?? ""),
    enabled: paymentId !== null,
    refetchInterval: (query) => (query.state.data && query.state.data.status !== "pending" ? false : 3000),
  })

  let status: PlacedStatus = "starting"
  if (!electronic || payment.data?.status === "succeeded") status = "confirmed"
  else if (start.state === "failed" || payment.data?.status === "failed") status = "failed"
  else if (start.state === "started") status = "pending"

  const retry = () => {
    setStart({ state: "starting" })
    void begin()
  }
  return { status, retry }
}
