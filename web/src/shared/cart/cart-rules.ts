/**
 * @module shared/cart/cart-rules
 * @purpose Pure "no mixing" rules of the cart, applied the same way to guests and customers.
 * @rules - One order type per cart (regular | shipping | event).
 *        - One grandma per cart (boxes and event products included).
 *        - The product must be enabled for that order type (Product.channels) and not unavailable.
 *        - Scheduling: a made-to-order item cannot share the cart with an item that does not allow scheduling.
 *        - The quantity cannot pass Product.stock (ready products).
 *        The backend re-validates everything at checkout; these rules only stop obvious mistakes early.
 * @used-by cart-store, useCart
 * @spec concept.md §4 (متى يصبح الطلب مجدولاً), §5 (قواعد السلة) · swagger ProductChannels, FulfillmentType
 */
import type { OrderType, Product } from "@/shared/types/api"
import type { AddCheck, Cart, CartItem, CartScheduling } from "./cart-types"

export function toCartItem(product: Product, quantity: number): CartItem {
  return {
    productId: String(product.id), // the Backend may send numeric ids
    name: product.name,
    imageUrl: product.images[0]?.image_url ?? null,
    unitPrice: product.price,
    saleUnit: product.sale_unit,
    grandma: { id: String(product.grandma.id), name: product.grandma.name },
    isBox: product.is_box,
    fulfillmentType: product.fulfillment_type,
    allowScheduling: product.allow_scheduling,
    leadTimeDays: product.lead_time_days ?? null,
    quantity,
  }
}

/** The most that can be ordered of a product: its stock, or null (no limit) when it is made to order. */
export function maxQuantity(product: Product): number | null {
  if (product.availability === "unavailable" || product.status !== "active") return 0
  return product.fulfillment_type === "made_to_order" ? null : (product.stock ?? null)
}

type SchedulingTraits = Pick<CartItem, "fulfillmentType" | "allowScheduling">

function schedulingClash(items: SchedulingTraits[]): boolean {
  const hasMadeToOrder = items.some((i) => i.fulfillmentType === "made_to_order")
  const hasNonSchedulable = items.some((i) => !i.allowScheduling)
  return hasMadeToOrder && hasNonSchedulable
}

export function checkAdd(cart: Cart, product: Product, orderType: OrderType, quantity = 1): AddCheck {
  if (product.availability === "unavailable" || product.status !== "active") {
    return { status: "ineligible", reason: "unavailable" }
  }
  if (!product.channels[orderType]) return { status: "ineligible", reason: "channel" }
  const max = maxQuantity(product)
  if (cart.items.length === 0) return max !== null && quantity > max ? { status: "ineligible", reason: "stock" } : { status: "ok" }

  if (cart.orderType !== orderType) return { status: "conflict", reason: "order_type" }
  if (cart.items[0].grandma.id !== String(product.grandma.id)) return { status: "conflict", reason: "grandma" }

  const traits: SchedulingTraits = {
    fulfillmentType: product.fulfillment_type,
    allowScheduling: product.allow_scheduling,
  }
  if (schedulingClash([...cart.items, traits])) return { status: "conflict", reason: "scheduling" }

  const inCart = cart.items.find((i) => i.productId === String(product.id))?.quantity ?? 0
  return max !== null && inCart + quantity > max ? { status: "ineligible", reason: "stock" } : { status: "ok" }
}

/** True when two non-empty carts can be merged into one without breaking a rule. */
export function canMerge(a: Cart, b: Cart): boolean {
  if (a.items.length === 0 || b.items.length === 0) return true
  return (
    a.orderType === b.orderType &&
    a.items[0].grandma.id === b.items[0].grandma.id &&
    !schedulingClash([...a.items, ...b.items])
  )
}

export function mergeCarts(base: Cart, extra: Cart): Cart {
  const items = base.items.map((i) => ({ ...i }))
  for (const item of extra.items) {
    const existing = items.find((i) => i.productId === item.productId)
    if (existing) existing.quantity += item.quantity
    else items.push({ ...item })
  }
  return { orderType: base.orderType ?? extra.orderType, items }
}

export function getScheduling(items: CartItem[]): CartScheduling {
  if (items.length === 0) return "unavailable"
  if (items.some((i) => i.fulfillmentType === "made_to_order")) return "required"
  return items.every((i) => i.allowScheduling) ? "optional" : "unavailable"
}

export function getSubtotal(items: CartItem[]): number {
  return items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0)
}
