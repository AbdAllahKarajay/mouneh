/**
 * @types order
 * @feature orders
 * @purpose Order models the orders UI works with (mapped from the Swagger AdminOrderSummary /
 *          AdminOrder by api/order-mappers.ts, so components never see the raw response).
 * @rules - Three independent dimensions: order_type × is_scheduled × is_gift.
 *        - `status` and `payment_status` are independent.
 *        - Only fields that exist in the Swagger. Money values are Backend values, never computed.
 *        - The order has no separate number: `id` is the reference shown to admins (§12 Q5).
 * @spec concept.md §15, §16 · swagger AdminOrderSummary, AdminOrder
 * @used-by orders API service, orders pages and components
 */
import type { ID, ISODate, ISODateTime, MoneyAmount } from "@/shared/types/common"

// Values shared with other features live in shared/order-display.
export { ORDER_STATUSES, ORDER_TYPES, PAYMENT_STATUSES } from "@/shared/order-display/order-enums"
export type { OrderStatus, OrderType, PaymentMethodType, PaymentStatus } from "@/shared/order-display/order-enums"
import type { OrderStatus, OrderType, PaymentMethodType, PaymentStatus } from "@/shared/order-display/order-enums"

/** One row of the unified orders table. */
export type OrderListItem = {
  id: ID
  order_type: OrderType
  is_scheduled: boolean
  is_gift: boolean
  status: OrderStatus
  payment_status: PaymentStatus
  total_amount: MoneyAmount
  grandma_id: ID
  grandma_name: string
  customer_id: ID | null
  customer_name: string | null
  customer_phone: string | null
  /** Meaning differs by order type (Backend A-05, §12 Q9). */
  delivery_date: ISODate | null
  created_at: ISODateTime
  updated_at: ISODateTime
}

export type OrderItem = {
  id: ID
  product_id: ID
  product_name: string
  quantity: number
  /** Price snapshot at order time. */
  unit_price: MoneyAmount
}

export type OrderAddress = {
  zone_name: string | null
  city: string
  street: string
  access_details: string | null
  phone: string
}

export type OrderShippingInfo = {
  country_name: string
  recipient_city: string
  recipient_name: string
  recipient_phone: string
  recipient_address: string
  preferred_send_date: ISODate | null
  shipping_notes: string | null
  shipping_company_name: string | null
  tracking_number: string | null
}

export type OrderEventInfo = {
  event_type: string
  event_date: ISODate
  event_time: string
  guests_count: number
  zone_name: string
  event_address: string
  contact_phone: string
  special_notes: string | null
}

export type OrderGiftInfo = {
  recipient_name: string | null
  recipient_phone: string | null
  recipient_zone_name: string | null
  recipient_address: string | null
  /** Free text until the packaging options exist (§12 Q16). */
  wrapping_type: string
  card_message: string | null
  sender_name: string | null
  hide_sender: boolean
}

export type OrderTimelineEntry = {
  id: ID
  status: OrderStatus
  changed_at: ISODateTime
  /** null = system (e.g. payment). */
  changed_by: ID | null
  note: string | null
}

export type OrderPaymentTransaction = {
  id: ID
  amount: MoneyAmount
  status: "pending" | "succeeded" | "failed"
  gateway_reference: string | null
  failure_reason: string | null
  created_at: ISODateTime
}

export type OrderRefund = {
  id: ID
  amount: MoneyAmount
  reason: string | null
  recorded_at: ISODateTime
}

/** Admin-only grandma contact. No order hours (B14, concept §36: removed). */
export type OrderGrandmaContact = {
  admin_phone: string | null
}

/** Full order (admin view). */
export type OrderDetails = OrderListItem & {
  items: OrderItem[]
  payment_method_name: string | null
  payment_method_type: PaymentMethodType | null
  address: OrderAddress | null
  /** e.g. "صباحية (09:00–12:00)" */
  delivery_period: string | null
  prepare_start_date: ISODate | null
  subtotal: MoneyAmount
  fee_amount: MoneyAmount
  customer_notes: string | null
  delivery_responsible_note: string | null
  /** Reason for any cancellation: admin rejection, admin cancel or customer cancel (ADR-028). */
  cancel_reason: string | null
  can_cancel: boolean
  cancel_deadline: ISODateTime | null
  shipping: OrderShippingInfo | null
  event: OrderEventInfo | null
  gift: OrderGiftInfo | null
  timeline: OrderTimelineEntry[]
  payment_transactions: OrderPaymentTransaction[]
  refunds: OrderRefund[]
  grandma_contact: OrderGrandmaContact | null
}
