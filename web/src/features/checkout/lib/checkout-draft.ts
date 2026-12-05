import { createContext, useContext } from "react"
import type { FieldValues, UseFormReturn } from "react-hook-form"
import { z } from "zod"
import { useFormDraft } from "@/shared/lib/useFormDraft"
import type { CartItem, CartSchedule } from "@/shared/cart"
import type { DeliveryAvailability, OrderType } from "@/shared/types/api"
import { today } from "@/shared/lib/format"
import { GIFT_ALLOWED, type CheckoutDraft } from "./checkout-request"

export const CheckoutDraftScope = createContext("")

export function checkoutFormName(scope: string, name: string) {
  return `checkout.${scope}.${name}`
}

export function useCheckoutFormName(name: string) {
  return checkoutFormName(useContext(CheckoutDraftScope), name)
}

export function useCheckoutFormDraft<T extends FieldValues>(
  name: string, form: UseFormReturn<T>, fields: readonly Extract<keyof T, string>[],
) {
  const scopedName = useCheckoutFormName(name)
  return useFormDraft(scopedName, form, { fields, keepOnUnmount: true })
}

export function checkoutCartSignature(orderType: OrderType, items: CartItem[]) {
  return JSON.stringify([orderType, items.map(({ productId, quantity }) => [productId, quantity]).sort(([a], [b]) => String(a).localeCompare(String(b)))])
}

export function checkoutScopeMatches(
  scope: { owner: string | undefined; sessionKey: string | null; cart: string },
  owner: string | undefined, sessionKey: string | null, cart: string,
) {
  return scope.owner !== undefined && scope.owner === owner && scope.sessionKey === sessionKey && scope.cart === cart
}

const savedSchema = z.object({
  cart: z.string(),
  step: z.number().int().min(1).max(5),
  addressId: z.string().nullable(),
  schedulePicked: z.boolean(),
  paymentId: z.string().nullable(),
  giftSelected: z.boolean(),
  quotedTotal: z.number().nonnegative().nullable(),
})

export function readCheckoutDraft(value: unknown, signature: string) {
  const parsed = savedSchema.safeParse(value)
  return parsed.success && parsed.data.cart === signature ? parsed.data : null
}

export function saveCheckoutDraft(cart: string, step: number, draft: CheckoutDraft, quotedTotal: number | null) {
  return savedSchema.parse({
    cart, step,
    addressId: draft.address ? String(draft.address.id) : null,
    schedulePicked: draft.schedule !== null,
    paymentId: draft.paymentMethod ? String(draft.paymentMethod.id) : null,
    giftSelected: draft.gift !== null,
    quotedTotal,
  })
}

export function restoredCheckoutStep(
  orderType: OrderType,
  saved: NonNullable<ReturnType<typeof readCheckoutDraft>>,
  hasAddress: boolean,
  hasValidSchedule: boolean,
  hasPaymentMethod: boolean,
) {
  // Shipping and event contact/address fields are not written to storage.
  if (orderType !== "regular" || saved.step === 1 || !hasAddress) return 1
  if (saved.step === 2 || !hasValidSchedule) return 2
  if (saved.giftSelected && GIFT_ALLOWED[orderType]) return 3
  return saved.step === 5 && !hasPaymentMethod ? 4 : saved.step
}

export function availableSchedule(value: CartSchedule | null, availability: DeliveryAvailability): CartSchedule | null {
  if (!value || value.date < today() || value.date < availability.min_date) return null
  const date = availability.dates.find((entry) => entry.date === value.date)
  const period = date?.periods.find((entry) => String(entry.id) === String(value.period.id))
  return period ? { date: value.date, period } : null
}
