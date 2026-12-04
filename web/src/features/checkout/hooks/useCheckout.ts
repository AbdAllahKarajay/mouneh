/**
 * @hook useCheckout
 * @feature checkout
 * @purpose State machine of the 5-step checkout: draft, open step, server preview, popups and order creation.
 * @data POST /orders/preview after steps 2 and 3 (whole request is then known) and before confirming · POST /orders.
 * @returns step, draft, preview, popup, error, busy, submitStep(step, patch), edit(step), confirm(), popup actions
 * @rules - One request at a time: a ref locks the double click before React re-renders (no Idempotency-Key in the API).
 *        - Editing a step re-locks the following ones; their values are kept.
 *        - Order types without gift skip step 3 (GIFT_ALLOWED).
 *        - Prices that differ from the cart, or 409 PRICE_CHANGED, open the price popup; nothing is created before the
 *          customer accepts (the accepted prices are then written to the cart).
 *        - On success onPlaced runs with the created order, the cart is cleared, and the orders list, the stock of the
 *          products and the unread notifications count are refreshed (the order took stock and sent a notice). When the
 *          answer never arrived (network / 5xx) the order may exist: the customer is told to check «طلباتي» first.
 *        - The draft and the open step are kept in this tab (sessionStorage, shared/lib/form-draft) for the same cart, so
 *          a refresh, or a login after the session expired, comes back to where the customer was. A restored step past
 *          pricing is priced again first. Placing the order, or opening the checkout with another cart, forgets every
 *          checkout draft (the step forms' too).
 * @used-by CheckoutFlow
 * @spec concept §5 · swagger previewOrder, createOrder
 */
import { useEffect, useRef, useState } from "react"
import { useQueryClient } from "@tanstack/react-query"
import { queryKeys, toApiError } from "@/shared/api"
import { useAuth } from "@/shared/auth"
import { useCart, type CartItem } from "@/shared/cart"
import type { Order, OrderPreview, OrderType } from "@/shared/types/api"
import { checkoutApi } from "../api"
import { getCart, useCartStore } from "@/shared/cart/cart-store"
import { getScheduling } from "@/shared/cart/cart-rules"
import { clearDraftGroup, draftKey, readDraft, writeDraft } from "@/shared/lib/form-draft"
import { CHECKOUT_LABELS } from "../labels"
import { buildCheckoutRequest, EMPTY_DRAFT, GIFT_ALLOWED, type CheckoutDraft } from "../lib/checkout-request"
import { staleReferences, toCheckoutProblem, type CheckoutProblem } from "../lib/checkout-errors"

export type PriceChange = { name: string; before: number; now: number }

export type CheckoutPopup =
  | { kind: "price"; preview: OrderPreview; changes: PriceChange[]; nextStep: number }
  | { kind: "zone"; step: number }
  | { kind: "date"; beforeLead: boolean }

type Options = {
  orderType: OrderType
  items: CartItem[]
  onPlaced: (order: Order, draft: CheckoutDraft) => void
}

function priceChanges(items: CartItem[], preview: OrderPreview): PriceChange[] {
  return preview.items.flatMap((line) => {
    const item = items.find((i) => i.productId === String(line.product_id))
    return item && item.unitPrice !== line.unit_price
      ? [{ name: line.name, before: item.unitPrice, now: line.unit_price }]
      : []
  })
}

type SavedCheckout = { cart: string; draft: CheckoutDraft; step: number }

/** Same products and quantities: a draft made for another cart is not restored. */
const cartSignature = (orderType: OrderType, items: CartItem[]) =>
  [orderType, ...items.map((i) => `${i.productId}x${i.quantity}`).sort()].join(",")

export function useCheckout({ orderType, items, onPlaced }: Options) {
  const cart = useCart()
  const { user } = useAuth()
  const savedKey = draftKey(user?.id, "checkout.state")
  const signature = cartSignature(orderType, items)
  const [restored] = useState(() => {
    const saved = readDraft<SavedCheckout>(savedKey)
    if (saved?.cart === signature && saved.draft && Number.isInteger(saved.step)) return saved
    clearDraftGroup(user?.id, "checkout.") // typed for another cart: start clean
    return null
  })
  const placed = useRef(false)
  const [draft, setDraft] = useState<CheckoutDraft>(() => {
    if (restored) return { ...EMPTY_DRAFT, ...restored.draft, schedule: cart.schedule ?? restored.draft.schedule ?? null }
    const shippingCountryId = useCartStore.getState().shippingCountryId
    const shippingInfo = orderType === "shipping" && shippingCountryId
      ? { shipping_country_id: shippingCountryId, recipient_city: "", recipient_name: "", recipient_phone: "", recipient_address: "" }
      : null
    return { ...EMPTY_DRAFT, schedule: cart.schedule ?? null, shippingInfo }
  })
  const [step, setStep] = useState(restored?.step ?? 1)
  const [preview, setPreview] = useState<OrderPreview | null>(null)
  const [popup, setPopup] = useState<CheckoutPopup | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [requiresSchedule, setRequiresSchedule] = useState(false)
  const scheduling = requiresSchedule ? "required" : getScheduling(items)
  const [busy, setBusyState] = useState(false)
  const locked = useRef(false)
  const client = useQueryClient()

  function setBusy(value: boolean) {
    locked.current = value
    setBusyState(value)
  }

  function report(err: unknown) {
    const problem: CheckoutProblem = toCheckoutProblem(err, items)
    for (const key of staleReferences(err)) void client.invalidateQueries({ queryKey: key })
    if (problem.kind === "zone") setPopup({ kind: "zone", step: problem.giftZone ? 3 : 1 })
    else if (problem.kind === "date") setPopup({ kind: "date", beforeLead: problem.beforeLead })
    else {
      if (problem.kind === "schedule") {
        if (problem.required) setRequiresSchedule(true)
        setPreview(null)
        setDraft((current) => ({ ...current, schedule: null }))
        cart.setSchedule(undefined)
        setStep(2)
      }
      setError(problem.text)
    }
  }

  /** Prices the draft. Returns the preview only when the customer has nothing to accept first. */
  async function priceDraft(next: CheckoutDraft, nextStep: number): Promise<OrderPreview | null> {
    try {
      const result = await checkoutApi.preview(buildCheckoutRequest(orderType, items, next))
      setPreview(result)
      const changes = priceChanges(items, result)
      if (changes.length) {
        setPopup({ kind: "price", preview: result, changes, nextStep })
        return null
      }
      return result
    } catch (err) {
      setPreview(null)
      report(err)
      return null
    }
  }

  async function submitStep(current: number, patch: Partial<CheckoutDraft>) {
    if (locked.current) return
    setError(null)
    const next = { ...draft, ...patch }
    if (orderType === "regular" && current >= 2 && scheduling === "required" && !next.schedule) {
      setStep(2)
      setError(CHECKOUT_LABELS.errors.SCHEDULING_REQUIRED)
      return
    }
    setDraft(next)
    if ("schedule" in patch) cart.setSchedule(patch.schedule ?? undefined)
    const nextStep = current === 2 && !GIFT_ALLOWED[orderType] ? 4 : current + 1
    if (current === 2 || current === 3) {
      setBusy(true)
      const priced = await priceDraft(next, nextStep)
      setBusy(false)
      if (!priced) return
    }
    setStep(nextStep)
  }

  function edit(target: number) {
    if (locked.current) return
    setError(null)
    if (target < 3) setPreview(null) // the totals may change with the address, zone or date
    setStep(target)
  }

  useEffect(() => {
    if (placed.current) return
    writeDraft(savedKey, { cart: signature, draft, step } satisfies SavedCheckout)
  }, [savedKey, signature, draft, step])

  // A restored step after pricing needs the server preview again before the order can be confirmed.
  const repriced = useRef(false)
  useEffect(() => {
    if (repriced.current || !restored || restored.step < 3) return
    repriced.current = true
    setBusy(true)
    void priceDraft(draft, restored.step).finally(() => setBusy(false))
  })

  async function confirm() {
    const method = draft.paymentMethod
    if (!preview || !method || locked.current) return
    setError(null)
    setBusy(true)
    try {
      const order = await checkoutApi.createOrder({
        ...buildCheckoutRequest(orderType, items, draft),
        payment_method_id: String(method.id),
        expected_total_amount: preview.total_amount,
      })
      placed.current = true
      clearDraftGroup(user?.id, "checkout.")
      onPlaced(order, draft)
      const current = getCart(useCartStore.getState().carts, user ? String(user.id) : "guest")
      if (current.orderType === orderType && current.items === items) cart.clear()
      void client.invalidateQueries({ queryKey: queryKeys.orders.lists(user?.id) })
      void client.invalidateQueries({ queryKey: queryKeys.products })
      void client.invalidateQueries({ queryKey: queryKeys.notifications.unread(user?.id) })
    } catch (err) {
      const apiError = toApiError(err)
      if (apiError.code === "PRICE_CHANGED") {
        const fresh = await priceDraft(draft, 5)
        if (fresh) setPopup({ kind: "price", preview: fresh, changes: [], nextStep: 5 })
      } else {
        if (apiError.status === 0 || apiError.status >= 500) setError(CHECKOUT_LABELS.errors.maybePlaced)
        else report(apiError)
      }
    } finally {
      setBusy(false)
    }
  }

  function acceptPrices() {
    if (popup?.kind !== "price") return
    cart.updatePrices(Object.fromEntries(popup.preview.items.map((i) => [String(i.product_id), i.unit_price])))
    setStep(popup.nextStep)
    setPopup(null)
  }

  function fixPopup() {
    if (popup?.kind === "zone") edit(popup.step)
    if (popup?.kind === "date") edit(2)
    setPopup(null)
  }

  return {
    step,
    draft,
    preview,
    scheduling,
    popup,
    error,
    busy,
    submitStep,
    edit,
    confirm,
    acceptPrices,
    fixPopup,
    closePopup: () => setPopup(null),
    showDatePopup: () => setPopup({ kind: "date", beforeLead: true }),
    /** Live selection before «تابع», so the summary can show the fee. */
    setDraft: (patch: Partial<CheckoutDraft>) => setDraft((d) => ({ ...d, ...patch })),
  }
}

export type Checkout = ReturnType<typeof useCheckout>
