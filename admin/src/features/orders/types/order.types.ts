/**
 * @types order
 * @feature orders
 * @purpose Order domain types: dimensions, statuses, core fields and type-specific extras.
 * @rules - Three independent dimensions: order_type × is_scheduled × is_gift (no "gift" or
 *          "scheduled" order type).
 *        - `status` and `payment_status` are independent.
 *        - Field names follow concept.md §16 / IMPLEMENTATION_PLAN §8.2. Fields marked
 *          PROVISIONAL are needed but not confirmed by the Backend.
 *        - FINANCIAL fields (item prices, totals, fees on the order) are intentionally NOT
 *          defined until agreed with the Backend and Part A (Contract 4).
 * @spec concept.md §4, §5, §7, §8, §9, §10, §16 · docs/api-contracts/orders.md
 * @used-by orders API service, orders pages (ADM-10+), Part A reports (via Contract 4)
 */
import type { ID, ISODate, ISODateTime } from "@/shared/types/common"

// ── Dimensions ─────────────────────────────────────────────────────────────

export const ORDER_TYPES = ["regular", "shipping", "event"] as const
export type OrderType = (typeof ORDER_TYPES)[number]

export const ORDER_STATUSES = [
  "pending",
  "awaiting_payment",
  "confirmed",
  "preparing",
  "ready",
  "out_for_delivery",
  "shipped",
  "in_transit",
  "delivered",
  "rejected",
  "cancelled",
] as const
export type OrderStatus = (typeof ORDER_STATUSES)[number]

export const PAYMENT_STATUSES = ["unpaid", "paid", "failed", "refunded"] as const
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number]

/**
 * Actions an admin may perform on an order.
 * PENDING (§15 Q11): whether the Backend returns `available_actions` per order.
 */
export const ORDER_ACTIONS = ["approve", "reject", "update_status", "cancel"] as const
export type OrderAction = (typeof ORDER_ACTIONS)[number]

// ── Core order (list row) ──────────────────────────────────────────────────

export type Order = {
  /** PROVISIONAL */
  id: ID
  /** PROVISIONAL: human-readable order number shown in tables. */
  order_number: string
  /** PROVISIONAL: customer reference (Contract 5: /admin/orders?customer=ID). */
  customer_id: ID
  /** PROVISIONAL: display name for the unified table (plan §8.4 «العميل»). */
  customer_name: string
  grandma_id: ID
  /** PROVISIONAL: display name for the unified table (plan §8.4 «الجدة»). */
  grandma_name: string

  order_type: OrderType
  is_scheduled: boolean
  is_gift: boolean

  status: OrderStatus
  payment_status: PaymentStatus

  delivery_date: ISODate | null
  /** PENDING: format of the delivery period (id vs label) — see delivery settings contract. */
  delivery_period: string | null
  /** Computed by the Backend: delivery_date − longest preparation time. */
  prepare_start_date: ISODate | null
  /** Set by the Backend when the order enters awaiting_payment. */
  payment_deadline: ISODateTime | null

  reject_reason: string | null
  cancel_reason: string | null
  /** Computed by the Backend. */
  can_cancel: boolean

  /** PENDING (§15 Q11). */
  available_actions?: OrderAction[]

  /** PROVISIONAL */
  created_at: ISODateTime
  /** PROVISIONAL */
  updated_at: ISODateTime
}

// ── Type-specific extras (concept.md §16 "Order extras") ───────────────────

/** Local delivery address (regular / scheduled / local gift / event location). PROVISIONAL. */
export type DeliveryAddress = {
  zone_id: ID
  zone_name?: string
  /** Free-text address details entered by the customer. */
  details: string
}

/** order_type = "shipping" (concept.md §5-ب, §9.2). PROVISIONAL field names. */
export type OrderShippingInfo = {
  destination_country_id: ID
  destination_country_name?: string
  recipient_city: string
  recipient_name: string
  recipient_phone: string
  shipping_address: string
  preferred_shipping_date: ISODate | null
  shipping_notes: string | null
  /** Set by admin when the order becomes `shipped` (ADM-23). */
  shipping_company_id: ID | null
  shipping_company_name?: string | null
  tracking_number: string | null
}

/** order_type = "event" (concept.md §8). PROVISIONAL field names. */
export type OrderEventInfo = {
  /** e.g. wedding, engagement, graduation … PENDING: fixed list or free text. */
  event_type: string
  event_date: ISODate
  /** `HH:mm` */
  event_time: string
  people_count: number
  location: DeliveryAddress
  contact_phone: string
  notes: string | null
}

/** is_gift = true (concept.md §7). Not available for event orders. PROVISIONAL field names. */
export type OrderGiftInfo = {
  recipient_name: string
  recipient_phone: string
  /** Local gift: recipient zone/address. Shipping gift: same as the shipping recipient (null). */
  recipient_address: DeliveryAddress | null
  packaging_type: string
  card_message: string | null
  sender_name: string | null
  hide_sender: boolean
}

/**
 * Order line item. PROVISIONAL.
 * FINANCIAL fields (unit price, line total) are pending agreement (Contract 4).
 */
export type OrderItem = {
  product_id: ID
  product_name: string
  quantity: number
  grandma_id: ID
}

/** Admin-only grandma operational info (concept.md §11, plan §8.5). PROVISIONAL. */
export type OrderGrandmaInfo = {
  id: ID
  name: string
  admin_phone: string
  order_hours_from: string
  order_hours_to: string
}

/** Customer summary shown on the order. PROVISIONAL (customers are owned by Part A). */
export type OrderCustomerInfo = {
  id: ID
  name: string
  phone: string
}

/** Full order returned by the details endpoint. */
export type OrderDetails = Order & {
  customer: OrderCustomerInfo
  grandma: OrderGrandmaInfo
  items: OrderItem[]
  /** Present for regular/scheduled orders delivered locally. */
  delivery_address: DeliveryAddress | null
  shipping: OrderShippingInfo | null
  event: OrderEventInfo | null
  gift: OrderGiftInfo | null
  /** Payment link/info when returned by the Backend (shipping / event after approval). */
  payment_url: string | null
}
