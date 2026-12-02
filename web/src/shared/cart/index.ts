/**
 * @module shared/cart
 * @purpose Public entry of the local cart (contract #1).
 */
export { useCart } from "./useCart"
export type { AddItemOptions, UseCartResult } from "./useCart"
export type {
  AddCheck,
  AddItemResult,
  Cart,
  CartConflictReason,
  CartIneligibleReason,
  CartItem,
  CartSchedule,
  CartScheduling,
  MergeChoice,
} from "./cart-types"
