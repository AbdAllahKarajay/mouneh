/**
 * @store useCartStore
 * @module shared/cart
 * @purpose One local cart per owner ("guest" or the user id), persisted in localStorage ("mouneh.carts").
 * @rules - Every change goes through cart-rules; nothing is removed or replaced without an explicit call
 *          (replaceWith / clear) that the UI triggers only after the customer chooses.
 *        - setSchedule keeps the slot chosen at checkout; adding/removing items drops it. updatePrices applies accepted new prices.
 *        - What is read from localStorage is validated (cart-storage): broken lines are dropped, the rest is kept.
 *          Another tab's changes are picked up through the storage event.
 *        - restoreItem undoes one removal: the whole previous cart (slot included) when nothing changed since, else the
 *          line back at its place when it still fits the cart (same order type and grandma); otherwise nothing.
 *        - adoptGuestCart(userId) runs on login/registration (س14): empty account cart → take the guest cart;
 *          compatible → merge; incompatible → keep both and set mergeConflict for the UI to ask.
 * @used-by useCart, auth-store (adoptGuestCart)
 * @spec concept.md §5 · decision س14 (guest cart, 2026-12-01)
 */
import { create } from "zustand"
import { persist } from "zustand/middleware"
import type { Id, OrderType, Product } from "@/shared/types/api"
import { sanitizeCarts } from "./cart-storage"
import { canMerge, checkAdd, mergeCarts, toCartItem } from "./cart-rules"
import type { AddItemResult, Cart, CartOwner, CartSchedule, MergeChoice } from "./cart-types"

const EMPTY_CART: Cart = { orderType: null, items: [] }

type CartState = {
  carts: Record<CartOwner, Cart>
  shippingCountryId?: string
  setShippingCountry: (id: string) => void
  /** Set when a guest cart and the account cart could not be merged after login. */
  mergeConflict: { userId: Id } | null
  addItem: (owner: CartOwner, product: Product, quantity: number, orderType: OrderType) => AddItemResult
  replaceWith: (owner: CartOwner, product: Product, quantity: number, orderType: OrderType) => AddItemResult
  setQuantity: (owner: CartOwner, productId: Id, quantity: number) => void
  removeItem: (owner: CartOwner, productId: Id) => void
  /** Undo of removeItem; `previous` is the cart as it was just before. Returns whether the line came back. */
  restoreItem: (owner: CartOwner, previous: Cart, productId: Id) => boolean
  clear: (owner: CartOwner) => void
  setSchedule: (owner: CartOwner, schedule: CartSchedule | undefined) => void
  updatePrices: (owner: CartOwner, prices: Record<Id, number>) => void
  adoptGuestCart: (userId: Id) => void
  resolveMergeConflict: (choice: MergeChoice) => void
}

export function getCart(carts: Record<CartOwner, Cart>, owner: CartOwner): Cart {
  return carts[owner] ?? EMPTY_CART
}

function without(carts: Record<CartOwner, Cart>, owner: CartOwner) {
  const next = { ...carts }
  delete next[owner]
  return next
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      carts: {},
      setShippingCountry: (shippingCountryId) => set({ shippingCountryId }),
      mergeConflict: null,

      addItem: (owner, product, quantity, orderType) => {
        const cart = getCart(get().carts, owner)
        const check = checkAdd(cart, product, orderType, quantity)
        if (check.status !== "ok") return check
        const existing = cart.items.find((i) => i.productId === String(product.id))
        const items = existing
          ? cart.items.map((i) => (i.productId === String(product.id) ? { ...i, quantity: i.quantity + quantity } : i))
          : [...cart.items, toCartItem(product, quantity)]
        set({ carts: { ...get().carts, [owner]: { orderType, items } } })
        return { status: "added" }
      },

      replaceWith: (owner, product, quantity, orderType) => {
        const check = checkAdd(EMPTY_CART, product, orderType, quantity)
        if (check.status !== "ok") return check
        set({ carts: { ...get().carts, [owner]: { orderType, items: [toCartItem(product, quantity)] } } })
        return { status: "added" }
      },

      setQuantity: (owner, productId, quantity) => {
        if (quantity <= 0) return get().removeItem(owner, productId)
        const cart = getCart(get().carts, owner)
        const items = cart.items.map((i) => (i.productId === productId ? { ...i, quantity } : i))
        set({ carts: { ...get().carts, [owner]: { ...cart, items } } })
      },

      removeItem: (owner, productId) => {
        const cart = getCart(get().carts, owner)
        const items = cart.items.filter((i) => i.productId !== productId)
        set({
          carts: items.length
            ? { ...get().carts, [owner]: { ...cart, items, schedule: undefined } }
            : without(get().carts, owner),
        })
      },

      restoreItem: (owner, previous, productId) => {
        const cart = getCart(get().carts, owner)
        const index = previous.items.findIndex((i) => i.productId === productId)
        if (index < 0 || cart.items.some((i) => i.productId === productId)) return false
        const untouched =
          cart.items.length === previous.items.length - 1 &&
          cart.items.every((item) => previous.items.some((p) => p.productId === item.productId && p.quantity === item.quantity))
        if (cart.items.length === 0 || untouched) {
          set({ carts: { ...get().carts, [owner]: previous } })
          return true
        }
        const line = previous.items[index]
        if (cart.orderType !== previous.orderType || cart.items[0].grandma.id !== line.grandma.id) return false
        const items = [...cart.items]
        items.splice(Math.min(index, items.length), 0, line)
        set({ carts: { ...get().carts, [owner]: { ...cart, items, schedule: undefined } } })
        return true
      },

      setSchedule: (owner, schedule) => {
        const cart = getCart(get().carts, owner)
        set({ carts: { ...get().carts, [owner]: { ...cart, schedule } } })
      },

      updatePrices: (owner, prices) => {
        const cart = getCart(get().carts, owner)
        const items = cart.items.map((i) => ({ ...i, unitPrice: prices[i.productId] ?? i.unitPrice }))
        set({ carts: { ...get().carts, [owner]: { ...cart, items } } })
      },

      clear: (owner) => set({ carts: without(get().carts, owner) }),

      adoptGuestCart: (userId) => {
        const { carts } = get()
        const guest = getCart(carts, "guest")
        if (guest.items.length === 0) return
        const account = getCart(carts, userId)
        if (account.items.length === 0) {
          set({ carts: { ...without(carts, "guest"), [userId]: guest } })
        } else if (canMerge(account, guest)) {
          set({ carts: { ...without(carts, "guest"), [userId]: mergeCarts(account, guest) } })
        } else {
          set({ mergeConflict: { userId } })
        }
      },

      resolveMergeConflict: (choice) => {
        const { carts, mergeConflict } = get()
        if (!mergeConflict) return
        const rest = without(carts, "guest")
        set({
          mergeConflict: null,
          carts: choice === "use_guest" ? { ...rest, [mergeConflict.userId]: getCart(carts, "guest") } : rest,
        })
      },
    }),
    {
      name: "mouneh.carts",
      version: 1,
      merge: (saved, current) => ({ ...current, ...sanitizeCarts(saved) }),
    },
  ),
)

if (typeof window !== "undefined") {
  window.addEventListener("storage", (event) => {
    if (event.key === "mouneh.carts") void useCartStore.persist?.rehydrate()
  })
}
