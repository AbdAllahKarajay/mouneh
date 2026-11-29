/**
 * @module order-mappers
 * @feature orders
 * @purpose Converts raw Swagger order payloads (AdminOrderSummary / AdminOrder) into the
 *          orders UI models, so components never depend on the raw response shape.
 * @rules - Pure mapping: no defaults that invent data (missing optional values become null).
 *        - Money and computed values (can_cancel, cancel_deadline) are copied as returned.
 * @uses order-api.types (raw), order.types (models)
 * @used-by orders.api.ts
 */
import type { RawOrder, RawOrderSummary } from "@/features/orders/types/order-api.types"
import type { OrderDetails, OrderListItem } from "@/features/orders/types/order.types"

function fullName(user: RawOrderSummary["customer"]): string | null {
  if (!user) return null
  return `${user.first_name} ${user.last_name}`.trim() || null
}

export function toOrderListItem(raw: RawOrderSummary): OrderListItem {
  return {
    id: raw.id,
    order_type: raw.order_type,
    is_scheduled: raw.is_scheduled,
    is_gift: raw.is_gift,
    status: raw.status,
    payment_status: raw.payment_status,
    total_amount: raw.total_amount,
    grandma_id: raw.grandma.id,
    grandma_name: raw.grandma.name,
    customer_id: raw.customer?.id ?? null,
    customer_name: fullName(raw.customer),
    customer_phone: raw.customer?.phone ?? null,
    delivery_date: raw.delivery_date ?? null,
    created_at: raw.created_at,
    updated_at: raw.updated_at,
  }
}

function periodLabel(period: RawOrder["delivery_period"]): string | null {
  if (!period) return null
  return `${period.name} (${period.start_time}–${period.end_time})`
}

export function toOrderDetails(raw: RawOrder): OrderDetails {
  return {
    ...toOrderListItem(raw),
    items: raw.items.map((item) => ({
      id: item.id,
      product_id: item.product_id,
      product_name: item.product_name,
      quantity: item.quantity,
      unit_price: item.unit_price,
    })),
    payment_method_name: raw.payment_method?.name ?? null,
    payment_method_type: raw.payment_method?.type ?? null,
    address: raw.address
      ? {
          zone_name: raw.address.delivery_zone?.name ?? null,
          city: raw.address.city,
          street: raw.address.street,
          access_details: raw.address.access_details ?? null,
          phone: raw.address.phone,
        }
      : null,
    delivery_period: periodLabel(raw.delivery_period),
    prepare_start_date: raw.prepare_start_date ?? null,
    subtotal: raw.subtotal,
    fee_amount: raw.fee_amount,
    customer_notes: raw.customer_notes ?? null,
    delivery_responsible_note: raw.delivery_responsible_note ?? null,
    reject_reason: raw.reject_reason ?? null,
    cancel_reason: raw.cancel_reason ?? null,
    can_cancel: raw.can_cancel,
    cancel_deadline: raw.cancel_deadline ?? null,
    shipping: raw.shipping
      ? {
          country_name: raw.shipping.shipping_country.name,
          recipient_city: raw.shipping.recipient_city,
          recipient_name: raw.shipping.recipient_name,
          recipient_phone: raw.shipping.recipient_phone,
          recipient_address: raw.shipping.recipient_address,
          preferred_send_date: raw.shipping.preferred_send_date ?? null,
          shipping_notes: raw.shipping.shipping_notes ?? null,
          shipping_company_name: raw.shipping.shipping_company_name ?? null,
          tracking_number: raw.shipping.tracking_number ?? null,
        }
      : null,
    event: raw.event
      ? {
          event_type: raw.event.event_type,
          event_date: raw.event.event_date,
          event_time: raw.event.event_time,
          guests_count: raw.event.guests_count,
          zone_name: raw.event.delivery_zone.name,
          event_address: raw.event.event_address,
          contact_phone: raw.event.contact_phone,
          special_notes: raw.event.special_notes ?? null,
        }
      : null,
    gift: raw.gift
      ? {
          recipient_name: raw.gift.recipient_name ?? null,
          recipient_phone: raw.gift.recipient_phone ?? null,
          recipient_zone_name: raw.gift.recipient_delivery_zone?.name ?? null,
          recipient_address: raw.gift.recipient_address ?? null,
          wrapping_type: raw.gift.wrapping_type,
          card_message: raw.gift.card_message ?? null,
          sender_name: raw.gift.sender_name ?? null,
          hide_sender: raw.gift.hide_sender,
        }
      : null,
    timeline: raw.timeline.map((entry) => ({
      id: entry.id,
      status: entry.status,
      changed_at: entry.changed_at,
      changed_by: entry.changed_by ?? null,
      note: entry.note ?? null,
    })),
    payment_transactions: raw.payment_transactions.map((tx) => ({
      id: tx.id,
      amount: tx.amount,
      status: tx.status,
      gateway_reference: tx.gateway_reference ?? null,
      failure_reason: tx.failure_reason ?? null,
      created_at: tx.created_at,
    })),
    refunds: raw.refunds.map((refund) => ({
      id: refund.id,
      amount: refund.amount,
      reason: refund.reason ?? null,
      recorded_at: refund.recorded_at,
    })),
    grandma_contact: raw.grandma_contact
      ? {
          admin_phone: raw.grandma_contact.admin_phone ?? null,
          order_hours_from: raw.grandma_contact.order_hours_from ?? null,
          order_hours_to: raw.grandma_contact.order_hours_to ?? null,
        }
      : null,
  }
}
