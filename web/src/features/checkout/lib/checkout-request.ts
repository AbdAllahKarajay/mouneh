/**
 * @module features/checkout/lib/checkout-request
 * @purpose The draft collected by the steps, and its conversion to the Swagger CheckoutRequest.
 * @rules - regular: address_id unless gift. Send delivery_date and delivery_period_id together when a slot is selected.
 *          The scheduling step requires both fields for made-to-order carts. Otherwise, omitting both requests the nearest slot.
 *        - shipping / event: their own object only; no address_id, no scheduling fields; event is never a gift.
 *        - gift on shipping omits the recipient fields (the API refuses them): the recipient is in `shipping`. Empty optional texts are omitted.
 *        - payment_method_id is not part of the preview; it is added on POST /orders only.
 *        - Contract 3.6.0: shipping sends shipping_city_id, never recipient_city; event and gift send only their zone id
 *          (the city picked to filter zones stays in the browser). Each object is built field by field: the API refuses
 *          any field it does not know (forbidNonWhitelisted).
 *        - Address texts = the fixed place + what was typed (withPlace): «لبنان، بيروت، …», «دمشق - وسط المدينة، …».
 * @spec swagger CheckoutRequest · concept §5, §7, §8
 */
import type { CartItem, CartSchedule } from "@/shared/cart"
import { withPlace } from "@/shared/address/lib"
import { toAbroadApiPhone, toApiPhone } from "@/shared/lib/phone"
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

/** Order types that can be a gift (concept §7). Events answer GIFT_NOT_ALLOWED. */
export const GIFT_ALLOWED: Record<OrderType, boolean> = { regular: true, shipping: true, event: false }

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
    recipient_address: withPlace(gift.address_place, gift.recipient_address),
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
    const info = draft.shippingInfo
    request.shipping = {
      shipping_country_id: info.shipping_country_id,
      shipping_city_id: info.shipping_city_id,
      recipient_name: info.recipient_name,
      recipient_phone: toAbroadApiPhone(info.recipient_phone),
      recipient_address: withPlace(info.address_place, info.recipient_address),
      preferred_send_date: draft.shippingDate.preferred_send_date,
      shipping_notes: optional(draft.shippingDate.shipping_notes),
    }
  }
  if (orderType === "event" && draft.eventInfo && draft.eventDate) {
    const info = draft.eventInfo
    request.event = {
      event_type: info.event_type,
      event_date: draft.eventDate.event_date,
      event_time: draft.eventDate.event_time,
      guests_count: Number(info.guests_count),
      delivery_zone_id: info.delivery_zone_id,
      event_address: withPlace(info.address_place, info.event_address),
      contact_phone: toApiPhone(info.contact_phone),
      special_notes: optional(info.special_notes),
    }
  }
  return request
}

export function longestLeadDays(items: CartItem[]): number {
  return Math.max(0, ...items.map((i) => i.leadTimeDays ?? 0))
}
