/**
 * @hook useCart
 * @module shared/cart
 * @purpose Contract #1 (B → A): the current visitor's cart (guest or customer) for any page or component.
 * @data useCartStore, keyed by the logged-in user id or "guest" (useAuthStore).
 * @returns items, orderType, grandma, cartCount, subtotal, scheduling,
 *          canAdd(product, orderType?), addItem(product, options?), replaceWith(product, options?),
 *          setQuantity, removeItem, restoreItem, clear, schedule, setSchedule, updatePrices, mergeConflict, resolveMergeConflict
 * @rules - addItem never changes the cart on conflict: it returns { status: "conflict", reason } and the page shows
 *          CartConflictDialog (keep cart / empty and start new → replaceWith). "ineligible" = product can't go in that order type.
 *        - No login needed to add (guest cart, س14). Defaults: quantity 1, orderType "regular".
 *          Shipping / event catalogs pass orderType "shipping" / "event".
 *        - cartCount = number of lines (quantities can be decimal). subtotal is display-only.
 * @used-by A: ProductCard / product, box and catalog pages · B: HeaderActions, CartPage, Checkout
 * @spec concept.md §4, §5 · work-split contract #1 (useCart().addItem(item), cartCount)
 */
import { useCallback, useMemo } from "react"
import type { GrandmaRef, Id, OrderType, Product } from "@/shared/types/api"
import { useAuthStore } from "@/shared/auth/auth-store"
import { checkAdd, getScheduling, getSubtotal } from "./cart-rules"
import { getCart, useCartStore } from "./cart-store"
import type { AddCheck, AddItemResult, Cart, CartItem, CartOwner, CartSchedule, CartScheduling, MergeChoice } from "./cart-types"

export type AddItemOptions = { quantity?: number; orderType?: OrderType }

export type UseCartResult = {
  items: CartItem[]
  orderType: OrderType | null
  grandma: GrandmaRef | null
  cartCount: number
  subtotal: number
  scheduling: CartScheduling
  canAdd: (product: Product, orderType?: OrderType) => AddCheck
  addItem: (product: Product, options?: AddItemOptions) => AddItemResult
  replaceWith: (product: Product, options?: AddItemOptions) => AddItemResult
  setQuantity: (productId: Id, quantity: number) => void
  removeItem: (productId: Id) => void
  /** Undo of removeItem with the cart as it was before (see cart-store). */
  restoreItem: (previous: Cart, productId: Id) => boolean
  clear: () => void
  schedule: CartSchedule | undefined
  setSchedule: (schedule: CartSchedule | undefined) => void
  updatePrices: (prices: Record<Id, number>) => void
  mergeConflict: boolean
  resolveMergeConflict: (choice: MergeChoice) => void
}

export function useCart(): UseCartResult {
  const owner: CartOwner = useAuthStore((s) => s.user?.id ?? "guest")
  const cart = useCartStore((s) => getCart(s.carts, owner))
  const mergeConflict = useCartStore((s) => s.mergeConflict !== null)
  const store = useCartStore.getState

  const canAdd = useCallback(
    (product: Product, orderType: OrderType = "regular") => checkAdd(cart, product, orderType),
    [cart],
  )
  const addItem = useCallback(
    (product: Product, o?: AddItemOptions) =>
      store().addItem(owner, product, o?.quantity ?? 1, o?.orderType ?? "regular"),
    [owner, store],
  )
  const replaceWith = useCallback(
    (product: Product, o?: AddItemOptions) =>
      store().replaceWith(owner, product, o?.quantity ?? 1, o?.orderType ?? "regular"),
    [owner, store],
  )
  const setQuantity = useCallback(
    (productId: Id, quantity: number) => store().setQuantity(owner, productId, quantity),
    [owner, store],
  )
  const removeItem = useCallback((productId: Id) => store().removeItem(owner, productId), [owner, store])
  const restoreItem = useCallback(
    (previous: Cart, productId: Id) => store().restoreItem(owner, previous, productId),
    [owner, store],
  )
  const clear = useCallback(() => store().clear(owner), [owner, store])
  const setSchedule = useCallback(
    (schedule: CartSchedule | undefined) => store().setSchedule(owner, schedule),
    [owner, store],
  )
  const updatePrices = useCallback(
    (prices: Record<Id, number>) => store().updatePrices(owner, prices),
    [owner, store],
  )
  const resolveMergeConflict = useCallback((choice: MergeChoice) => store().resolveMergeConflict(choice), [store])

  const derived = useMemo(
    () => ({
      grandma: cart.items[0]?.grandma ?? null,
      cartCount: cart.items.length,
      subtotal: getSubtotal(cart.items),
      scheduling: getScheduling(cart.items),
    }),
    [cart.items],
  )

  return {
    items: cart.items,
    orderType: cart.orderType,
    ...derived,
    canAdd,
    addItem,
    replaceWith,
    setQuantity,
    removeItem,
    restoreItem,
    clear,
    schedule: cart.schedule,
    setSchedule,
    updatePrices,
    mergeConflict,
    resolveMergeConflict,
  }
}
