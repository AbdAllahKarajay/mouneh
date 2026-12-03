/**
 * @module features/cart/lib/demo-cart
 * @purpose DEV ONLY: /cart?demo=regular|scheduled|shipping|event fills the cart for checkout walkthroughs.
 * @rules Runs only under import.meta.env.DEV; uses the normal cart rules (one grandma, channel, scheduling).
 * @used-by CartPage
 */
import { listProducts } from "@/features/products/api"
import type { UseCartResult } from "@/shared/cart"
import type { OrderType } from "@/shared/types/api"

export async function fillDemoCart(kind: string, cart: Pick<UseCartResult, "clear" | "addItem">) {
  const orderType: OrderType = kind === "shipping" || kind === "event" ? kind : "regular"
  const { data } = await listProducts({ channel: orderType, limit: 50 })
  const wanted = data.filter(
    (p) => p.channels[orderType] && (orderType !== "regular" || (p.fulfillment_type === "made_to_order") === (kind === "scheduled")),
  )
  cart.clear()
  let added = 0
  for (const product of wanted) {
    if (added < 2 && cart.addItem(product, { orderType }).status === "added") added += 1
  }
}
