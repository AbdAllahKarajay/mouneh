/**
 * @page OrderDetailsPage
 * @feature orders
 * @purpose Full order details for admins (concept §15): actions, general info, customer, grandma,
 *          items with prices, delivery / shipping / scheduled / event / gift sections, payment
 *          (method, amounts, transactions, refunds), reasons, timeline, and the grandma summary.
 * @realtime useOrderLive: the status and timeline update live (socket /orders).
 * @data useOrderDetails(orderId) → ordersApi.details (GET /admin/orders/{id}).
 * @rules - Shows only the sections that apply to the order's type and flags.
 *        - Displays Backend values: subtotal, fees and totals are never computed here. The item
 *          line total is shown as quantity × unit price (display only; confirmed by the Backend, B12).
 *        - Grandma contact is admin-only (never shown to customers).
 *        - After an action the order is reloaded from the Backend (no local status change).
 * @layout PageHero (number, badges, total) → actions → two columns from xl: main (items, delivery /
 *         shipping / scheduled / event / gift, grandma summary) and side (customer, grandma, payment,
 *         reasons, vertical timeline). One column below xl.
 * @uses PageHero, OrderActionsBar, GrandmaSummaryCard, OrderSection, OrderTimeline, DescriptionList,
 *       DataTable, status badges, type indicators, LoadingState, ErrorState, EmptyState
 * @used-by part-b-routes.tsx (/admin/orders/:orderId)
 * @spec concept.md §15, §16, §17 · swagger AdminOrder
 */
import {
  ArrowRightIcon,
  CalendarClockIcon,
  CircleAlertIcon,
  CreditCardIcon,
  GiftIcon,
  HistoryIcon,
  PackageIcon,
  PartyPopperIcon,
  PlaneIcon,
  SearchXIcon,
  TruckIcon,
  UserIcon,
  UsersRoundIcon,
} from "lucide-react"
import { useMemo } from "react"
import { Link, useParams } from "react-router-dom"

import { ROUTES } from "@/app/router/paths"
import { Button } from "@/components/ui/button"
import { GrandmaSummaryCard } from "@/features/orders/components/GrandmaSummaryCard"
import { OrderActionsBar } from "@/features/orders/components/OrderActionsBar"
import { OrderSection } from "@/features/orders/components/OrderSection"
import { OrderTimeline } from "@/features/orders/components/OrderTimeline"
import { useOrderDetails } from "@/features/orders/hooks/useOrderDetails"
import { useOrderLive } from "@/features/orders/hooks/useOrderLive"
import { eventTypeLabel, ordersLabels, paymentMethodTypeLabels } from "@/features/orders/labels"
import type { OrderDetails, OrderItem, OrderRefund } from "@/features/orders/types/order.types"
import { DataTable } from "@/shared/components/data-table/DataTable"
import { createDataTableColumnHelper } from "@/shared/components/data-table/data-table-features"
import { DescriptionList } from "@/shared/components/description-list/DescriptionList"
import { EmptyState } from "@/shared/components/empty-state/EmptyState"
import { ErrorState } from "@/shared/components/error-state/ErrorState"
import { LoadingState } from "@/shared/components/loading-state/LoadingState"
import { PageHero } from "@/shared/components/page-hero/PageHero"
import { displayValue, formatDate, formatDateTime } from "@/shared/lib/format/date"
import { formatAmount } from "@/shared/lib/format/number"
import { OrderStatusBadge, PaymentStatusBadge } from "@/shared/order-display/OrderStatusBadges"
import { GiftIndicator, OrderTypeBadge, ScheduledIndicator } from "@/shared/order-display/OrderTypeIndicators"

const d = ordersLabels.details
const fl = d.fields
const itemCol = createDataTableColumnHelper<OrderItem>()
const refundCol = createDataTableColumnHelper<OrderRefund>()

const ltr = (value: string | null | undefined) => <span dir="ltr">{displayValue(value)}</span>
const money = (value: number) => <span className="tabular-nums">{formatAmount(value)}</span>

function yesNo(value: boolean) {
  return value ? ordersLabels.yes : ordersLabels.no
}

function BackLink() {
  return (
    <Button asChild variant="ghost" size="sm" className="self-start">
      <Link to={ROUTES.orders}>
        <ArrowRightIcon className="ltr:rotate-180" />
        {d.back}
      </Link>
    </Button>
  )
}

export function OrderDetailsPage() {
  const { orderId } = useParams<{ orderId: string }>()
  const { data: order, error, isLoading, isRetrying, refetch } = useOrderDetails(orderId)
  useOrderLive(orderId)

  // Previous data is kept during a reload, but only for the same order.
  const current = order && order.id === orderId ? order : undefined

  let content
  if (current && !error) {
    content = <OrderDetailsContent order={current} />
  } else if (isLoading) {
    content = <LoadingState className="min-h-64" />
  } else if (error?.kind === "not_found") {
    content = <EmptyState icon={SearchXIcon} title={d.notFoundTitle} description={d.notFoundDescription} />
  } else if (error) {
    content = <ErrorState kind={error.kind} description={error.message} onRetry={refetch} isRetrying={isRetrying} />
  }

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 md:p-6">
      <BackLink />
      {content}
    </div>
  )
}

function OrderDetailsContent({ order }: { order: OrderDetails }) {
  const itemColumns = useMemo(
    () =>
      itemCol.columns([
        itemCol.accessor("product_name", { header: fl.product, enableSorting: false }),
        itemCol.accessor("quantity", { header: fl.quantity, enableSorting: false }),
        itemCol.accessor("unit_price", {
          header: fl.unitPrice,
          enableSorting: false,
          cell: ({ getValue }) => money(getValue()),
        }),
        itemCol.display({
          id: "line_total",
          header: fl.lineTotal,
          cell: ({ row }) => money(Math.round(row.original.quantity * row.original.unit_price * 100) / 100),
        }),
      ]),
    []
  )
  const refundColumns = useMemo(
    () =>
      refundCol.columns([
        refundCol.accessor("recorded_at", {
          header: fl.date,
          enableSorting: false,
          cell: ({ getValue }) => formatDateTime(getValue()),
        }),
        refundCol.accessor("amount", { header: fl.amount, enableSorting: false, cell: ({ getValue }) => money(getValue()) }),
        refundCol.accessor("reason", { header: fl.reason, enableSorting: false, cell: ({ getValue }) => displayValue(getValue()) }),
      ]),
    []
  )
  const isShipping = order.order_type === "shipping"
  const isEvent = order.order_type === "event"
  const paidAmount = order.payment_transactions
    .filter((tx) => tx.status === "succeeded")
    .map((tx) => formatAmount(tx.amount))
    .join("، ")

  return (
    <div className="flex flex-col gap-4 md:gap-5">
      <PageHero
        eyebrow={`${fl.createdAt}: ${formatDateTime(order.created_at)}`}
        title={d.heroTitle(order.id)}
        badges={
          <>
            <OrderStatusBadge status={order.status} />
            <PaymentStatusBadge status={order.payment_status} />
            <OrderTypeBadge orderType={order.order_type} />
            {order.is_scheduled && <ScheduledIndicator value />}
            {order.is_gift && <GiftIndicator value />}
          </>
        }
        aside={
          <>
            <span className="text-sm text-muted-foreground">{fl.total}</span>
            <span className="text-2xl font-bold text-primary">{money(order.total_amount)}</span>
            <span className="text-xs text-muted-foreground">
              {fl.updatedAt}: {formatDateTime(order.updated_at)}
            </span>
          </>
        }
      />

      <OrderActionsBar order={order} />

      <div className="grid items-start gap-4 md:gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(18rem,24rem)]">
        <div className="flex min-w-0 flex-col gap-4 md:gap-5">
          <OrderSection title={d.sections.items} icon={PackageIcon}>
            <DataTable columns={itemColumns} data={order.items} getRowId={(item) => item.id} />
          </OrderSection>

          {!isShipping && !isEvent && (
            <OrderSection title={d.sections.delivery} icon={TruckIcon}>
              <DescriptionList
                columns={2}
                items={[
                  { label: fl.zone, value: displayValue(order.address?.zone_name) },
                  {
                    label: fl.address,
                    value: displayValue(order.address ? [order.address.city, order.address.street].join("، ") : null),
                  },
                  { label: fl.accessDetails, value: displayValue(order.address?.access_details), hidden: !order.address?.access_details },
                  { label: fl.addressPhone, value: ltr(order.address?.phone), hidden: !order.address },
                  { label: fl.deliveryDate, value: formatDate(order.delivery_date) },
                  { label: fl.deliveryPeriod, value: displayValue(order.delivery_period) },
                  { label: fl.deliveryNote, value: displayValue(order.delivery_responsible_note) },
                ]}
              />
            </OrderSection>
          )}

          {isShipping && order.shipping && (
            <OrderSection title={d.sections.shipping} icon={PlaneIcon}>
              <DescriptionList
                columns={2}
                items={[
                  { label: fl.country, value: order.shipping.country_name },
                  { label: fl.city, value: order.shipping.recipient_city },
                  { label: fl.recipient, value: order.shipping.recipient_name },
                  { label: fl.recipientPhone, value: ltr(order.shipping.recipient_phone) },
                  { label: fl.shippingAddress, value: order.shipping.recipient_address },
                  { label: fl.preferredSendDate, value: formatDate(order.shipping.preferred_send_date) },
                  { label: fl.shippingCompany, value: displayValue(order.shipping.shipping_company_name) },
                  { label: fl.trackingNumber, value: ltr(order.shipping.tracking_number) },
                  { label: fl.shippingNotes, value: displayValue(order.shipping.shipping_notes) },
                ]}
              />
            </OrderSection>
          )}

          {order.is_scheduled && (
            <OrderSection title={d.sections.scheduled} icon={CalendarClockIcon}>
              <DescriptionList
                columns={2}
                items={[
                  { label: fl.deliveryDate, value: formatDate(order.delivery_date) },
                  { label: fl.deliveryPeriod, value: displayValue(order.delivery_period) },
                  { label: fl.prepareStartDate, value: formatDate(order.prepare_start_date) },
                ]}
              />
            </OrderSection>
          )}

          {isEvent && order.event && (
            <OrderSection title={d.sections.event} icon={PartyPopperIcon}>
              <DescriptionList
                columns={2}
                items={[
                  { label: fl.eventType, value: eventTypeLabel(order.event.event_type) },
                  { label: fl.eventDate, value: formatDate(order.event.event_date) },
                  { label: fl.eventTime, value: ltr(order.event.event_time) },
                  { label: fl.guestsCount, value: order.event.guests_count },
                  { label: fl.zone, value: order.event.zone_name },
                  { label: fl.location, value: order.event.event_address },
                  { label: fl.contactPhone, value: ltr(order.event.contact_phone) },
                  { label: fl.notes, value: displayValue(order.event.special_notes) },
                ]}
              />
            </OrderSection>
          )}

          {order.is_gift && order.gift && (
            <OrderSection title={d.sections.gift} icon={GiftIcon}>
              <DescriptionList
                columns={2}
                items={[
                  { label: fl.recipient, value: displayValue(order.gift.recipient_name), hidden: isShipping },
                  { label: fl.recipientPhone, value: ltr(order.gift.recipient_phone), hidden: isShipping },
                  { label: fl.zone, value: displayValue(order.gift.recipient_zone_name), hidden: isShipping },
                  { label: fl.address, value: displayValue(order.gift.recipient_address), hidden: isShipping },
                  { label: fl.packaging, value: order.gift.wrapping_type },
                  { label: fl.cardMessage, value: displayValue(order.gift.card_message) },
                  { label: fl.sender, value: displayValue(order.gift.sender_name) },
                  { label: fl.hideSender, value: yesNo(order.gift.hide_sender) },
                ]}
              />
            </OrderSection>
          )}

          <GrandmaSummaryCard order={order} />
        </div>

        <aside className="flex min-w-0 flex-col gap-4 md:gap-5">
          <OrderSection title={d.sections.customer} icon={UserIcon}>
            <DescriptionList
              items={[
                { label: fl.name, value: displayValue(order.customer_name) },
                { label: fl.phone, value: ltr(order.customer_phone) },
                { label: fl.customerNotes, value: displayValue(order.customer_notes) },
              ]}
            />
          </OrderSection>

          <OrderSection title={d.sections.grandma} icon={UsersRoundIcon}>
            <DescriptionList
              items={[
                { label: fl.name, value: order.grandma_name },
                { label: fl.adminPhone, value: ltr(order.grandma_contact?.admin_phone) },
              ]}
            />
          </OrderSection>

          <OrderSection title={d.sections.payment} icon={CreditCardIcon}>
            <DescriptionList
              items={[
                {
                  label: fl.paymentMethod,
                  value: order.payment_method_type
                    ? paymentMethodTypeLabels[order.payment_method_type]
                    : displayValue(order.payment_method_name),
                },
                { label: fl.subtotal, value: money(order.subtotal) },
                { label: fl.fee, value: money(order.fee_amount) },
                { label: fl.total, value: <strong className="text-primary">{money(order.total_amount)}</strong> },
                { label: fl.paidTransactions, value: paidAmount, hidden: !paidAmount },
              ]}
            />
            {order.refunds.length > 0 && (
              <div className="mt-4 flex flex-col gap-2">
                <h3 className="text-sm font-bold">{d.sections.refunds}</h3>
                <DataTable columns={refundColumns} data={order.refunds} getRowId={(refund) => refund.id} />
              </div>
            )}
          </OrderSection>

          {(order.cancel_reason || order.cancel_deadline) && (
            <OrderSection title={d.sections.reasons} icon={CircleAlertIcon}>
              <DescriptionList
                items={[
                  { label: fl.cancelReason, value: order.cancel_reason, hidden: !order.cancel_reason },
                  { label: fl.cancelDeadline, value: formatDateTime(order.cancel_deadline), hidden: !order.cancel_deadline },
                ]}
              />
            </OrderSection>
          )}

          <OrderSection title={d.sections.timeline} icon={HistoryIcon}>
            <OrderTimeline entries={order.timeline} />
          </OrderSection>
        </aside>
      </div>
    </div>
  )
}
