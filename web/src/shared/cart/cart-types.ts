/**
 * @module shared/cart/cart-types
 * @purpose Types of the local cart (contract #1).
 * @rules Prices here are a display snapshot only; the backend re-prices at checkout (POST /orders/preview).
 * @spec concept.md §4, §5 · swagger Product, OrderType, FulfillmentType
 */
import type { DeliveryPeriod, GrandmaRef, Id, OrderType, Product } from "@/shared/types/api"

export type CartItem = {
  productId: Id
  name: string
  imageUrl: string | null
  /** Unit price at the time of adding (display only). */
  unitPrice: number
  saleUnit: string
  grandma: GrandmaRef
  isBox: boolean
  fulfillmentType: Product["fulfillment_type"]
  allowScheduling: boolean
  leadTimeDays: number | null
  /** Decimal allowed (weight-based sales). */
  quantity: number
}

/** Delivery slot the customer picked at checkout (scheduled orders); shown in the cart (concept §5). */
export type CartSchedule = { date: string; period: DeliveryPeriod }

export type Cart = {
  orderType: OrderType | null
  items: CartItem[]
  /** Cleared whenever the items change, because the longest lead time may change. */
  schedule?: CartSchedule
}

/** Problems the customer can resolve by emptying the cart and starting a new one (replaceWith). */
export type CartConflictReason = "order_type" | "grandma" | "scheduling"

/** Problems that no cart action can fix: the product cannot go in this kind of order. */
export type CartIneligibleReason = "channel" | "unavailable" | "stock"

export type AddCheck =
  | { status: "ok" }
  | { status: "conflict"; reason: CartConflictReason }
  | { status: "ineligible"; reason: CartIneligibleReason }

export type AddItemResult =
  | { status: "added" }
  | { status: "conflict"; reason: CartConflictReason }
  | { status: "ineligible"; reason: CartIneligibleReason }

/** "required": a made-to-order item is in the cart; "optional": all items ready and schedulable. */
export type CartScheduling = "required" | "optional" | "unavailable"

export type CartOwner = "guest" | Id

export type MergeChoice = "keep_account" | "use_guest"
