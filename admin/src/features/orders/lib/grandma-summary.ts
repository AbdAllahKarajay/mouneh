/**
 * @module grandma-summary
 * @feature orders
 * @purpose ADM-21: build the preparation summary the admin sends to the grandma manually
 *          (WhatsApp / call / print — concept.md §1, plan §8.11).
 * @rules - Generated only from the Backend order data.
 *        - Includes only what the grandma needs to prepare: order number, grandma name,
 *          products and quantities, delivery date/period, prepare start date, event size,
 *          gift packaging, preparation notes.
 *        - EXCLUDES sensitive / unnecessary data: customer name, phones, addresses, recipient
 *          details, card message, payment and any price.
 * @used-by GrandmaSummaryCard
 */
import { orderTypeLabels, ordersLabels } from "@/features/orders/labels"
import type { OrderDetails } from "@/features/orders/types/order.types"
import { formatDate } from "@/shared/lib/format/date"

const s = ordersLabels.summary

export type SummaryLine = { label: string; value: string }

export function buildGrandmaSummary(order: OrderDetails) {
  const lines: SummaryLine[] = [
    { label: s.orderNumber, value: order.order_number },
    { label: s.grandma, value: order.grandma.name },
    { label: s.orderType, value: orderTypeLabels[order.order_type] ?? order.order_type },
  ]

  if (order.delivery_date) lines.push({ label: s.deliveryDate, value: formatDate(order.delivery_date) })
  if (order.delivery_period) lines.push({ label: s.deliveryPeriod, value: order.delivery_period })
  if (order.prepare_start_date) {
    lines.push({ label: s.prepareStartDate, value: formatDate(order.prepare_start_date) })
  }
  if (order.event) {
    lines.push({ label: s.eventDate, value: `${formatDate(order.event.event_date)} ${order.event.event_time}` })
    lines.push({ label: s.peopleCount, value: String(order.event.people_count) })
  }
  if (order.gift) lines.push({ label: s.giftPackaging, value: order.gift.packaging_type })
  if (order.event?.notes) lines.push({ label: s.notes, value: order.event.notes })

  const products = order.items.map((item) => `• ${item.product_name} × ${item.quantity}`)

  const text = [
    ...lines.map((line) => `${line.label}: ${line.value}`),
    "",
    `${s.products}:`,
    ...products,
  ].join("\n")

  return { lines, products, text }
}
