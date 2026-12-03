/**
 * @store useAddToCartStore
 * @module shared/cart
 * @purpose The outcome of the last «أضف إلى السلة», shown once for the whole site by CartFeedback.
 * @used-by useAddToCart, CartFeedback
 */
import { create } from "zustand"
import type { OrderType, Product } from "@/shared/types/api"
import type { CartConflictReason, CartIneligibleReason } from "./cart-types"

export type AddOutcome =
  | { kind: "added"; name: string }
  | { kind: "conflict"; reason: CartConflictReason; product: Product; quantity: number; orderType: OrderType }
  | { kind: "ineligible"; reason: CartIneligibleReason }
  | { kind: "failed"; text: string }

type AddToCartState = { outcome: AddOutcome | null; show: (outcome: AddOutcome) => void; dismiss: () => void }

export const useAddToCartStore = create<AddToCartState>((set) => ({
  outcome: null,
  show: (outcome) => set({ outcome }),
  dismiss: () => set({ outcome: null }),
}))
