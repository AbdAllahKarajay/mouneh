/**
 * @component InfoCards
 * @feature orders
 * @purpose Side cards of the order details: shipping / event / gift information, delivery, payment and cancellation.
 * @rules - Regular and scheduled: delivery + payment. Gift: gift card first, delivery shows the recipient.
 *        - Shipping: one shipping card (carrier and tracking appear when the admin records them) + payment.
 *        - Event: event card + delivery (as drawn) + payment. Cancelled adds date, reason and refunded amount.
 * @used-by OrderDetailsPage
 * @spec concept §3.9-ج · Figma «تفاصيل طلبي» (كل الأنواع)
 */
import type { ReactNode } from "react"
import {
  Barcode,
  Building2,
  CalendarDays,
  Cake,
  CircleX,
  Clock,
  EyeOff,
  Gift,
  Globe,
  MapPin,
  NotepadText,
  Phone,
  Plane,
  Truck,
  User,
  Wallet,
  type LucideIcon,
} from "lucide-react"
import { dayOf, formatMoney, formatNumericDay, formatPeriod, formatTime } from "@/shared/lib/format"
import type { Order } from "@/shared/types/api"
import { DETAILS_LABELS as L, EVENT_LABELS } from "../labels"
import { PaymentBadge } from "./badges"
import { SectionTitle } from "./SectionTitle"

export function InfoCards({ order }: { order: Order }) {
  return (
    <div className="flex min-w-0 flex-col gap-[13px]">
      {order.shipping && <ShippingCard shipping={order.shipping} />}
      {order.event && <EventCard event={order.event} />}
      {order.gift && <GiftCard gift={order.gift} fallbackName={order.shipping?.recipient_name} />}
      {!order.shipping && <DeliveryCard order={order} />}
      <PaymentCard order={order} />
      {order.status === "cancelled" && <CancelledCard order={order} />}
    </div>
  )
}

function Card({ icon, title, framed, children }: { icon: LucideIcon; title: string; framed?: boolean; children: ReactNode }) {
  return (
    <section className="rounded-[20px] border border-(--b-stroke) bg-brand-cream p-[18px]">
      <SectionTitle icon={icon}>{title}</SectionTitle>
      <dl className={framed ? "mt-4 rounded-[14px] border border-(--b-stroke) bg-(--b-surface)/40 px-3.5 py-2" : "mt-3"}>{children}</dl>
    </section>
  )
}

type RowProps = { icon?: LucideIcon; label: string; ltr?: boolean; divider?: boolean; children: ReactNode }

function Row({ icon: Icon, label, ltr, divider, children }: RowProps) {
  return (
    <div className={`flex min-h-10 items-center justify-between gap-4 py-1.5 ${divider ? "mt-2 border-t border-(--b-stroke) pt-3" : ""}`}>
      <dt className="flex shrink-0 items-center gap-2.5 text-sm leading-tight font-light text-(--b-text-subtle)">
        {Icon && <Icon className="size-[18px] shrink-0 text-brand-burgundy" strokeWidth={1.7} aria-hidden="true" />}
        {label}
      </dt>
      <dd dir={ltr ? "ltr" : undefined} className="min-w-0 text-end text-sm leading-snug font-normal wrap-anywhere text-brand-ink">
        {children}
      </dd>
    </div>
  )
}

function slotText(order: Order): string {
  if (!order.delivery_date) return L.none
  return [formatNumericDay(order.delivery_date), order.delivery_period && formatPeriod(order.delivery_period)].filter(Boolean).join(" — ")
}

function DeliveryCard({ order }: { order: Order }) {
  const { gift, event, address } = order
  const place = event
    ? [event.delivery_zone.name, event.event_address].join("، ")
    : gift?.recipient_address
      ? [gift.recipient_delivery_zone?.name, gift.recipient_address].filter(Boolean).join("، ")
      : address
        ? [address.city, address.delivery_zone?.name, address.street, address.access_details].filter(Boolean).join("، ")
        : L.none
  const when = event ? `${formatNumericDay(event.event_date)} — ${formatTime(event.event_time)}` : slotText(order)
  return (
    <Card icon={Truck} title={L.delivery.title}>
      <Row icon={MapPin} label={gift ? L.delivery.recipientAddress : L.delivery.address}>
        {place}
      </Row>
      {gift?.recipient_phone && (
        <Row icon={Phone} label={L.delivery.recipientPhone} ltr>
          {gift.recipient_phone}
        </Row>
      )}
      <Row icon={CalendarDays} label={order.is_scheduled ? L.delivery.scheduled : L.delivery.expected}>
        {when}
      </Row>
    </Card>
  )
}

function PaymentCard({ order }: { order: Order }) {
  return (
    <Card icon={Wallet} title={L.payment.title}>
      <Row label={L.payment.method}>{order.payment_method?.name ?? L.none}</Row>
      <Row label={L.payment.status}>
        <PaymentBadge status={order.payment_status} />
      </Row>
      <Row label={L.payment.total}>
        <span className="text-brand-burgundy">{formatMoney(order.total_amount)}</span>
      </Row>
    </Card>
  )
}

function ShippingCard({ shipping }: { shipping: NonNullable<Order["shipping"]> }) {
  const S = L.shipping
  return (
    <Card icon={Plane} title={S.title} framed>
      <Row icon={Globe} label={S.country}>
        {shipping.shipping_country.name}
      </Row>
      <Row icon={Building2} label={S.city}>
        {shipping.recipient_city}
      </Row>
      <Row icon={User} label={S.name}>
        {shipping.recipient_name}
      </Row>
      <Row icon={Phone} label={S.phone} ltr>
        {shipping.recipient_phone}
      </Row>
      <Row icon={MapPin} label={S.address}>
        {shipping.recipient_address}
      </Row>
      <Row icon={CalendarDays} label={S.date}>
        {shipping.preferred_send_date ? formatNumericDay(shipping.preferred_send_date) : L.none}
      </Row>
      <Row icon={NotepadText} label={S.notes}>
        {shipping.shipping_notes || S.noNotes}
      </Row>
      <Row icon={Truck} label={S.company} divider>
        {shipping.shipping_company_name || L.none}
      </Row>
      <Row icon={Barcode} label={S.tracking} ltr>
        {shipping.tracking_number || L.none}
      </Row>
    </Card>
  )
}

function EventCard({ event }: { event: NonNullable<Order["event"]> }) {
  const E = L.event
  return (
    <Card icon={Cake} title={E.title} framed>
      <Row icon={Building2} label={E.type}>
        {EVENT_LABELS[event.event_type]}
      </Row>
      <Row icon={CalendarDays} label={E.date}>
        {formatNumericDay(event.event_date)}
      </Row>
      <Row icon={Clock} label={E.time}>
        {formatTime(event.event_time)}
      </Row>
      <Row icon={User} label={E.guests}>
        {E.guestsValue(event.guests_count)}
      </Row>
      <Row icon={MapPin} label={E.address}>
        {[event.delivery_zone.name, event.event_address].join("، ")}
      </Row>
      <Row icon={Phone} label={E.phone} ltr>
        {event.contact_phone}
      </Row>
      <Row icon={NotepadText} label={E.notes}>
        {event.special_notes || E.noNotes}
      </Row>
    </Card>
  )
}

function GiftCard({ gift, fallbackName }: { gift: NonNullable<Order["gift"]>; fallbackName?: string }) {
  const G = L.gift
  return (
    <Card icon={Gift} title={G.title} framed>
      <Row icon={User} label={G.name}>
        {gift.recipient_name || fallbackName || L.none}
      </Row>
      <Row icon={Gift} label={G.wrapping}>
        {gift.wrapping_type}
      </Row>
      <Row icon={NotepadText} label={G.message}>
        {gift.card_message || L.none}
      </Row>
      <Row icon={User} label={G.sender}>
        {gift.sender_name || L.none}
      </Row>
      <Row icon={EyeOff} label={G.hide}>
        {gift.hide_sender ? G.yes : G.no}
      </Row>
    </Card>
  )
}

function CancelledCard({ order }: { order: Order }) {
  const C = L.cancelled
  const at = order.timeline.findLast((entry) => entry.status === "cancelled")?.changed_at
  const refunded = order.refunds.reduce((sum, r) => sum + r.amount, 0)
  return (
    <Card icon={CircleX} title={C.title}>
      <Row label={C.date}>{at ? formatNumericDay(dayOf(at)) : L.none}</Row>
      <Row label={C.reason}>{order.cancel_reason || C.noReason}</Row>
      {refunded > 0 && <Row label={C.refund}>{formatMoney(refunded)}</Row>}
    </Card>
  )
}
