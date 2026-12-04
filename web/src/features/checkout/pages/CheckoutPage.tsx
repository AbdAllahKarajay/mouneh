/**
 * @page CheckoutPage
 * @feature checkout
 * @purpose /checkout for every order type (the type comes from the cart) and the success popup.
 * @data useCart; the placed order keeps a snapshot of the items because the cart is cleared on success.
 * @rules Guarded by RequireAuth. An empty cart goes back to /cart. Changing the cart type restarts the flow.
 * @used-by router (/checkout)
 * @spec concept §5 · Figma «إتمام الطلب»
 */
import "@/shared/styles/motion.css"
import "@/shared/styles/b-tokens.css"
import { useState } from "react"
import { Navigate } from "react-router-dom"
import { Container } from "@/components/shared/Container"
import { useCart, type CartItem } from "@/shared/cart"
import { MergeCartDialog } from "@/shared/cart/MergeCartDialog"
import type { Order, OrderType, PaymentMethod } from "@/shared/types/api"
import { CheckoutFlow } from "../components/CheckoutFlow"
import { OrderPlacedDialog } from "../components/OrderPlacedDialog"
import { CHECKOUT_LABELS } from "../labels"

type Placed = { order: Order; method: PaymentMethod; items: CartItem[]; orderType: OrderType }

export function CheckoutPage() {
  const cart = useCart()
  const [placed, setPlaced] = useState<Placed | null>(null)
  const items = placed?.items ?? cart.items
  const orderType = placed?.orderType ?? cart.orderType

  if (items.length === 0 || !orderType) return <Navigate to="/cart" replace />

  return (
    <div className="min-h-[calc(100svh-511px)] bg-(--b-surface) pb-16">
      <Container className="m-enter max-w-[1384px]">
        <h1 className="pt-10 pb-8 text-[40px] leading-none font-bold text-brand-burgundy lg:pt-16">{CHECKOUT_LABELS.title}</h1>
        <CheckoutFlow
          key={orderType}
          orderType={orderType}
          items={items}
          placed={placed !== null}
          onPlaced={(order, draft) => {
            if (draft.paymentMethod) setPlaced({ order, method: draft.paymentMethod, items, orderType })
          }}
        />
      </Container>
      {placed ? <OrderPlacedDialog order={placed.order} method={placed.method} /> : <MergeCartDialog />}
    </div>
  )
}
