/**
 * @module features/checkout/schemas
 * @purpose Client-side validation of the checkout forms, mirroring the Swagger limits (the server stays the source of truth).
 * @rules Phones: 09 + 10 digits or "+" and a country code (shared/lib/phone); the shipping recipient (abroad): "+" only.
 * @spec swagger AddressInput, ShippingDetailInput, EventDetailInput, GiftDetailInput
 */
import { z } from "zod"
import { today } from "@/shared/lib/format"
import { isInternationalPhone, isValidPhone } from "@/shared/lib/phone"
import { cardDigits } from "./lib/card"
import { CHECKOUT_LABELS, EVENT_TYPE_LABELS } from "./labels"

const v = CHECKOUT_LABELS.validation

const text = (max: number) => z.string().trim().min(1, v.required).max(max, v.tooLong)
const optionalText = (max: number) => z.string().trim().max(max, v.tooLong)
const phone = z.string().trim().min(1, v.required).refine(isValidPhone, v.phone)
/** The recipient of a shipping order lives abroad: "+" and the country code only. */
const phoneAbroad = z.string().trim().min(1, v.required).refine(isInternationalPhone, v.phoneAbroad)
const choice = z.string().min(1, v.required)

export const shippingInfoSchema = z.object({
  shipping_country_id: choice,
  recipient_city: text(100),
  recipient_name: text(100),
  recipient_phone: phoneAbroad,
  recipient_address: text(500),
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
  delivery_zone_id: choice,
  event_address: text(500),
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
  recipient_address: text(500),
})
/** Shipping order: the recipient is the shipping recipient, so recipient fields are not sent. */
export const shippingGiftSchema = z.object({
  ...giftBase,
  recipient_name: z.string(),
  recipient_phone: z.string(),
  recipient_delivery_zone_id: z.string(),
  recipient_address: z.string(),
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
