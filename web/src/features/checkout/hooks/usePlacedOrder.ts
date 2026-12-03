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
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { QUERY_POLICY, queryKeys, toApiError } from "@/shared/api"
import { useAuth } from "@/shared/auth"
import type { Id, PaymentInitiation, PaymentMethod } from "@/shared/types/api"
import { checkoutApi } from "../api"

export type PlacedStatus = "confirmed" | "starting" | "pending" | "failed"

type Start = { state: "starting" } | { state: "failed" } | { state: "started"; paymentId: Id | null } | { state: "paid" }

function redirectUrl(initiation: PaymentInitiation): string | null {
  const url = initiation.gateway_action?.payment_url
  return typeof url === "string" && /^https?:\/\//.test(url) ? url : null
}

async function stateOfOrder(orderId: Id): Promise<Start> {
  try {
    const order = await checkoutApi.order(orderId)
    return order.payment_status === "paid" ? { state: "paid" } : { state: "started", paymentId: null }
  } catch {
    return { state: "failed" }
  }
}

export function usePlacedOrder(orderId: Id, method: PaymentMethod) {
  const client = useQueryClient()
  const { user } = useAuth()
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
    } catch (err) {
      // 409: the order already has a payment (paid, or still pending) — ask the order instead of failing.
      setStart(toApiError(err).isConflict ? await stateOfOrder(String(orderId)) : { state: "failed" })
    }
  }, [orderId, methodId])

  useEffect(() => {
    if (!electronic || startedFor.current === orderId) return
    startedFor.current = orderId
    void begin()
  }, [electronic, orderId, begin])

  const paymentId = start.state === "started" ? start.paymentId : null
  const payment = useQuery({
    ...QUERY_POLICY.live,
    queryKey: queryKeys.payment(paymentId),
    queryFn: ({ signal }) => checkoutApi.payment(paymentId ?? "", signal),
    enabled: paymentId !== null,
    refetchInterval: (query) => (query.state.data && query.state.data.status !== "pending" ? false : 3000),
  })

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
    setStart({ state: "starting" })
    void begin()
  }
  return { status, retry }
}
