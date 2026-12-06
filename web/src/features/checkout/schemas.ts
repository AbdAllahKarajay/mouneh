/**
 * @module features/checkout/schemas
 * @purpose Client-side validation of the checkout forms, mirroring the Swagger limits (the server stays the source of truth).
 * @rules Contract 3.6.0: shipping sends shipping_city_id (recipient_city is only the picked name, for display); an address
 *        text field holds what is typed after its fixed place (`address_place`, joined by checkout-request), ≤400 so the
 *        whole stays under the API 500.
 *        Phones: 09 + 10 digits or "+" and a country code (shared/lib/phone); the shipping recipient (abroad): "+" and a country code, or 0 and a local number.
 * @spec swagger AddressInput, ShippingDetailInput, EventDetailInput, GiftDetailInput
 */
import { z } from "zod"
import { today } from "@/shared/lib/format"
import { isAbroadPhone, isValidPhone } from "@/shared/lib/phone"
import { cardDigits } from "./lib/card"
import { CHECKOUT_LABELS, EVENT_TYPE_LABELS } from "./labels"

const v = CHECKOUT_LABELS.validation

const text = (max: number) => z.string().trim().min(1, v.required).max(max, v.tooLong)
const optionalText = (max: number) => z.string().trim().max(max, v.tooLong)
const phone = z.string().trim().min(1, v.required).refine(isValidPhone, v.phone)
/** The recipient of a shipping order lives abroad: "+" and the country code, or a local number starting with 0. */
const phoneAbroad = z.string().trim().min(1, v.required).refine(isAbroadPhone, v.phoneAbroad)
/** What may be typed after the fixed place of an address text (place ≤ ~60 + «، » + this ≤ 500). */
const PLACE_DETAIL_MAX = 400
const choice = z.string().min(1, v.required)

export const shippingInfoSchema = z.object({
  shipping_country_id: choice,
  shipping_city_id: choice,
  recipient_city: z.string(),
  recipient_name: text(100),
  recipient_phone: phoneAbroad,
  recipient_address: text(PLACE_DETAIL_MAX),
  address_place: z.string(),
})
export type ShippingInfoValues = z.infer<typeof shippingInfoSchema>

const day = z
  .string()
  .min(1, v.required)
  .refine((d) => d >= today(), v.past)

export const shippingDateSchema = z.object({
  preferred_send_date: day,
  shipping_notes: optionalText(1000),
})
export type ShippingDateValues = z.infer<typeof shippingDateSchema>

const EVENT_TYPES = Object.keys(EVENT_TYPE_LABELS) as [keyof typeof EVENT_TYPE_LABELS, ...(keyof typeof EVENT_TYPE_LABELS)[]]

export const eventInfoSchema = z.object({
  event_type: z.enum(EVENT_TYPES, { error: v.required }),
  guests_count: z
    .string()
    .trim()
    .regex(/^[1-9]\d{0,5}$/, v.guests),
  contact_phone: phone,
  city_id: choice,
  delivery_zone_id: choice,
  event_address: text(PLACE_DETAIL_MAX),
  address_place: z.string(),
  special_notes: optionalText(1000),
})
export type EventInfoValues = z.infer<typeof eventInfoSchema>

export const eventDateSchema = z.object({
  event_date: day,
  event_time: z.string().regex(/^\d{2}:\d{2}$/, v.time),
})
export type EventDateValues = z.infer<typeof eventDateSchema>

const giftBase = {
  wrapping_type: choice,
  card_message: optionalText(1000),
  sender_name: optionalText(100),
  hide_sender: z.boolean(),
}

/** Regular order: the gift has its own recipient. */
export const localGiftSchema = z.object({
  ...giftBase,
  recipient_name: text(100),
  recipient_phone: phone,
  recipient_delivery_zone_id: choice,
  recipient_address: text(PLACE_DETAIL_MAX),
  address_place: z.string(),
})
/** Shipping order: the recipient is the shipping recipient, so recipient fields are not sent. */
export const shippingGiftSchema = z.object({
  ...giftBase,
  recipient_name: z.string(),
  recipient_phone: z.string(),
  recipient_delivery_zone_id: z.string(),
  recipient_address: z.string(),
  address_place: z.string(),
})
export type GiftValues = z.infer<typeof localGiftSchema>

const c = CHECKOUT_LABELS.card.errors

/** Electronic payment card. Checked in the browser only (light checks, the card is not real): never sent to the backend. */
export const cardSchema = z.object({
  holder: z.string().trim().min(1, c.holder),
  number: z.string().refine((n) => cardDigits(n).length === 16, c.numberLength),
  expiry: z.string().min(1, c.expiry),
  cvv: z.string().regex(/^\d{3,4}$/, c.cvv),
})
export type CardValues = z.infer<typeof cardSchema>
