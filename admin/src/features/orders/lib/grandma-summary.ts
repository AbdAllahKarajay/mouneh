/**
 * @module grandma-summary
 * @feature orders
 * @purpose Builds the preparation summary the admin sends to the grandma manually (copy / print,
 *          concept §15 «إبلاغ الجدة»).
 * @rules - Generated only from the Backend order data.
 *        - Includes only what the grandma needs to prepare: order number, grandma, type, products
 *          and quantities, delivery date/period, prepare start date, event size, gift packaging,
 *          preparation notes (customer / event notes).
 *        - EXCLUDES customer name, phones, addresses, recipient details, card message, payment
 *          and any price.
 * @used-by GrandmaSummaryCard
 */
import { orderTypeLabels, ordersLabels } from "@/features/orders/labels"
import type { OrderDetails } from "@/features/orders/types/order.types"
import { formatDate } from "@/shared/lib/format/date"

const s = ordersLabels.summary

export type SummaryLine = { label: string; value: string }

export function buildGrandmaSummary(order: OrderDetails) {
  const lines: SummaryLine[] = [
    { label: s.orderNumber, value: `#${order.id}` },
    { label: s.grandma, value: order.grandma_name },
    { label: s.orderType, value: orderTypeLabels[order.order_type] ?? order.order_type },
  ]

  if (order.delivery_date) lines.push({ label: s.deliveryDate, value: formatDate(order.delivery_date) })
  if (order.delivery_period) lines.push({ label: s.deliveryPeriod, value: order.delivery_period })
  if (order.prepare_start_date) lines.push({ label: s.prepareStartDate, value: formatDate(order.prepare_start_date) })
  if (order.shipping?.preferred_send_date) {
    lines.push({ label: s.preferredSendDate, value: formatDate(order.shipping.preferred_send_date) })
  }
  if (order.event) {
    lines.push({ label: s.eventDate, value: `${formatDate(order.event.event_date)} ${order.event.event_time}` })
    lines.push({ label: s.guestsCount, value: String(order.event.guests_count) })
  }
  if (order.gift) lines.push({ label: s.giftPackaging, value: order.gift.wrapping_type })
  const notes = [order.customer_notes, order.event?.special_notes].filter(Boolean).join(" — ")
  if (notes) lines.push({ label: s.notes, value: notes })

  const products = order.items.map((item) => `• ${item.product_name} × ${item.quantity}`)

  const text = [...lines.map((line) => `${line.label}: ${line.value}`), "", `${s.products}:`, ...products].join("\n")

  return { lines, products, text }
}
