/**
 * @module features/checkout/lib/checkout-draft
 * @purpose Where the customer got to in checkout, kept across a refresh or a trip to another page (cart, product, …),
 *          for every order type: regular, scheduled, shipping, event.
 * @rules - sessionStorage (shared/lib/form-draft): gone when the tab closes. Kept only while the cart is the same
 *          (signature of type + products + quantities); a changed cart starts again from step 1.
 *        - Saved: the step, the picked address / slot / payment method ids, and the values of the steps already sent
 *          (shipping recipient, send date, event info and date, gift). The payment card is never saved.
 *        - On restore each value is checked again with its step schema (a date may have passed): the flow resumes at the
 *          first step whose value is missing or no longer valid.
 * @used-by hooks/useCheckout, steps (useCheckoutFormDraft)
 */
import { createContext, useContext } from "react"
import type { FieldValues, UseFormReturn } from "react-hook-form"
import { z } from "zod"
import { useFormDraft } from "@/shared/lib/useFormDraft"
import type { CartItem, CartSchedule } from "@/shared/cart"
import type { DeliveryAvailability, OrderType } from "@/shared/types/api"
import { today } from "@/shared/lib/format"
import { GIFT_ALLOWED, type CheckoutDraft } from "./checkout-request"
import { eventDateSchema, eventInfoSchema, localGiftSchema, shippingDateSchema, shippingGiftSchema, shippingInfoSchema } from "../schemas"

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
  // Checked with the step schemas on restore (restoredForms), not here: a saved date may have passed since.
  forms: z.object({
    shippingInfo: z.unknown(),
    shippingDate: z.unknown(),
    eventInfo: z.unknown(),
    eventDate: z.unknown(),
    gift: z.unknown(),
  }).partial().optional(),
})

type SavedCheckout = z.infer<typeof savedSchema>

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
    forms: {
      shippingInfo: draft.shippingInfo,
      shippingDate: draft.shippingDate,
      eventInfo: draft.eventInfo,
      eventDate: draft.eventDate,
      gift: draft.gift,
    },
  })
}

function valid<T>(schema: z.ZodType<T>, value: unknown): T | null {
  const parsed = schema.safeParse(value)
  return parsed.success ? parsed.data : null
}

/** The saved step values that are still valid. A gift of a regular order is kept only for the same step 1 zone. */
export function restoredForms(orderType: OrderType, saved: SavedCheckout, shippingCountryId: string | undefined, addressZoneId: string | null) {
  const forms = saved.forms ?? {}
  let shippingInfo = orderType === "shipping" ? valid(shippingInfoSchema, forms.shippingInfo) : null
  if (shippingInfo && shippingCountryId && shippingInfo.shipping_country_id !== shippingCountryId) shippingInfo = null
  let gift = saved.giftSelected && GIFT_ALLOWED[orderType]
    ? valid(orderType === "regular" ? localGiftSchema : shippingGiftSchema, forms.gift)
    : null
  if (gift && orderType === "regular" && gift.recipient_delivery_zone_id !== addressZoneId) gift = null
  return {
    shippingInfo,
    shippingDate: orderType === "shipping" ? valid(shippingDateSchema, forms.shippingDate) : null,
    eventInfo: orderType === "event" ? valid(eventInfoSchema, forms.eventInfo) : null,
    eventDate: orderType === "event" ? valid(eventDateSchema, forms.eventDate) : null,
    gift,
  }
}

export function restoredCheckoutStep(
  orderType: OrderType,
  saved: SavedCheckout,
  done: { first: boolean; second: boolean; gift: boolean; payment: boolean },
) {
  // first = address (regular) / recipient (shipping) / event info; second = slot / send date / event date.
  if (saved.step === 1 || !done.first) return 1
  if (saved.step === 2 || !done.second) return 2
  if (saved.giftSelected && GIFT_ALLOWED[orderType] && !done.gift) return 3
  return saved.step === 5 && !done.payment ? 4 : saved.step
}

export function availableSchedule(value: CartSchedule | null, availability: DeliveryAvailability): CartSchedule | null {
  if (!value || value.date < today() || value.date < availability.min_date) return null
  const date = availability.dates.find((entry) => entry.date === value.date)
  const period = date?.periods.find((entry) => String(entry.id) === String(value.period.id))
  return period ? { date: value.date, period } : null
}
