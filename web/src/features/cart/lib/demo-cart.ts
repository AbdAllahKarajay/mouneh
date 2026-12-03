/**
 * @module features/cart/lib/demo-cart
 * @purpose DEV ONLY: /cart?demo=regular|scheduled|shipping|event fills the cart from GET /products, because the
 *          «أضف إلى السلة» buttons (Part A) are not wired to useCart yet. Remove once A wires contract #1.
 * @rules Runs only under import.meta.env.DEV; uses the normal cart rules (one grandma, channel, scheduling).
 * @used-by CartPage
 */
import { apiRequest, type PaginatedResponse } from "@/shared/api"
import type { UseCartResult } from "@/shared/cart"
import type { OrderType, Product } from "@/shared/types/api"

export async function fillDemoCart(kind: string, cart: Pick<UseCartResult, "clear" | "addItem">) {
  const { data } = await apiRequest<PaginatedResponse<Product>>({ url: "/products", params: { limit: 50 } })
  const orderType: OrderType = kind === "shipping" || kind === "event" ? kind : "regular"
  const wanted = data.filter(
    (p) => p.channels[orderType] && (orderType !== "regular" || (p.fulfillment_type === "made_to_order") === (kind === "scheduled")),
  )
  cart.clear()
  let added = 0
  for (const product of wanted) {
    if (added < 2 && cart.addItem(product, { orderType }).status === "added") added += 1
  }
}
