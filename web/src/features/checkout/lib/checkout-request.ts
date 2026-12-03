/**
 * @module features/checkout/lib/checkout-request
 * @purpose The draft collected by the steps, and its conversion to the Swagger CheckoutRequest.
 * @rules - regular: address_id unless gift; delivery_date + delivery_period_id both or neither.
 *        - shipping / event: their own object only; no address_id, no scheduling fields; event is never a gift.
 *        - gift on shipping omits the recipient fields. Empty optional texts are omitted.
 *        - payment_method_id is not part of the preview; it is added on POST /orders only.
 * @spec swagger CheckoutRequest · concept §5, §7, §8
 */
import type { CartItem, CartSchedule } from "@/shared/cart"
import { toApiPhone } from "@/shared/lib/phone"
import { API_MOCKING_ENABLED } from "@/shared/api/env"
import type { Address, CheckoutRequest, OrderType, PaymentMethod } from "@/shared/types/api"
import type { EventDateValues, EventInfoValues, GiftValues, ShippingDateValues, ShippingInfoValues } from "../schemas"

export type CheckoutDraft = {
  address: Address | null
  schedule: CartSchedule | null
  shippingInfo: ShippingInfoValues | null
  shippingDate: ShippingDateValues | null
  eventInfo: EventInfoValues | null
  eventDate: EventDateValues | null
  gift: GiftValues | null
  paymentMethod: PaymentMethod | null
  customerNotes: string
}

export const EMPTY_DRAFT: CheckoutDraft = {
  address: null,
  schedule: null,
  shippingInfo: null,
  shippingDate: null,
  eventInfo: null,
  eventDate: null,
  gift: null,
  paymentMethod: null,
  customerNotes: "",
}

/**
 * Order types that can be a gift. Shipping: concept §7, Swagger and Figma allow it but the backend answers
 * GIFT_NOT_ALLOWED (ب1); set it to true once the backend accepts — the shipping gift form is still in GiftStep.
 */
export const GIFT_ALLOWED: Record<OrderType, boolean> = { regular: true, shipping: API_MOCKING_ENABLED, event: false }

const optional = (value: string) => value || undefined

function giftDetail(gift: GiftValues, orderType: OrderType): CheckoutRequest["gift"] {
  const common = {
    wrapping_type: gift.wrapping_type,
    card_message: optional(gift.card_message),
    sender_name: gift.hide_sender ? undefined : optional(gift.sender_name),
    hide_sender: gift.hide_sender,
  }
  if (orderType !== "regular") return common
  return {
    ...common,
    recipient_name: gift.recipient_name,
    recipient_phone: toApiPhone(gift.recipient_phone),
    recipient_delivery_zone_id: gift.recipient_delivery_zone_id,
    recipient_address: gift.recipient_address,
  }
}

export function buildCheckoutRequest(orderType: OrderType, items: CartItem[], draft: CheckoutDraft): CheckoutRequest {
  const gift = GIFT_ALLOWED[orderType] ? draft.gift : null
  const request: CheckoutRequest = {
    order_type: orderType,
    items: items.map((i) => ({ product_id: i.productId, quantity: i.quantity })),
    is_gift: gift !== null,
    customer_notes: optional(draft.customerNotes.trim()),
  }
  if (gift) request.gift = giftDetail(gift, orderType)

  if (orderType === "regular") {
    if (!gift && draft.address) request.address_id = String(draft.address.id)
    if (draft.schedule) {
      request.delivery_date = draft.schedule.date
      request.delivery_period_id = String(draft.schedule.period.id)
    }
  }
  if (orderType === "shipping" && draft.shippingInfo && draft.shippingDate) {
    request.shipping = {
      ...draft.shippingInfo,
      recipient_phone: toApiPhone(draft.shippingInfo.recipient_phone),
      preferred_send_date: draft.shippingDate.preferred_send_date,
      shipping_notes: optional(draft.shippingDate.shipping_notes),
    }
  }
  if (orderType === "event" && draft.eventInfo && draft.eventDate) {
    request.event = {
      ...draft.eventInfo,
      ...draft.eventDate,
      guests_count: Number(draft.eventInfo.guests_count),
      contact_phone: toApiPhone(draft.eventInfo.contact_phone),
      special_notes: optional(draft.eventInfo.special_notes),
    }
  }
  return request
}

export function longestLeadDays(items: CartItem[]): number {
  return Math.max(0, ...items.map((i) => i.leadTimeDays ?? 0))
}
