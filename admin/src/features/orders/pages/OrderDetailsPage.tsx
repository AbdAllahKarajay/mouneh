/**
 * @page OrderDetailsPage
 * @feature orders
 * @purpose Full order details for admins (ADM-11) with actions (ADM-20/23), payment countdown
 *          and the grandma summary (ADM-21): general, customer, items, grandma,
 *          delivery or shipping, scheduled, event, gift, payment, reasons.
 * @data useOrderDetails(orderId) → ordersApi.details (PROPOSED contract).
 * @rules - Shows only the sections that apply to the order's type and flags.
 *        - Displays Backend values only: no price/fee/total calculation; financial fields are
 *          not shown until agreed (Contract 4).
 *        - Grandma operational info is admin-only (never shown to customers).
 *        - Actions come from status-flow (Backend available_actions first); after a success the
 *          order is reloaded from the Backend (no local status change).
 * @uses OrderActionsBar, PaymentCountdown, GrandmaSummaryCard, OrderSection, DescriptionList,
 *       DataTable, status badges, type indicators,
 *       LoadingState, ErrorState, EmptyState
 * @used-by part-b-routes.tsx (/admin/orders/:orderId)
 * @spec concept.md §4, §7, §8, §9, §11.2 · IMPLEMENTATION_PLAN §8.5
 */
import {
  ArrowRightIcon,
  CalendarClockIcon,
  CircleAlertIcon,
  CreditCardIcon,
  ExternalLinkIcon,
  GiftIcon,
  InfoIcon,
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
import { PaymentCountdown } from "@/features/orders/components/PaymentCountdown"
import { OrderStatusBadge, PaymentStatusBadge } from "@/features/orders/components/OrderStatusBadges"
import {
  GiftIndicator,
  OrderTypeBadge,
  ScheduledIndicator,
} from "@/features/orders/components/OrderTypeIndicators"
import { ordersLabels } from "@/features/orders/labels"
import { useOrderDetails } from "@/features/orders/hooks/useOrderDetails"
import type { DeliveryAddress, OrderDetails, OrderItem } from "@/features/orders/types/order.types"
import { DataTable } from "@/shared/components/data-table/DataTable"
import { createDataTableColumnHelper } from "@/shared/components/data-table/data-table-features"
import { DescriptionList } from "@/shared/components/description-list/DescriptionList"
import { EmptyState } from "@/shared/components/empty-state/EmptyState"
import { ErrorState } from "@/shared/components/error-state/ErrorState"
import { LoadingState } from "@/shared/components/loading-state/LoadingState"
import { displayValue, formatDate, formatDateTime } from "@/shared/lib/format/date"

const d = ordersLabels.details
const fl = d.fields
const itemCol = createDataTableColumnHelper<OrderItem>()

function yesNo(value: boolean) {
  return value ? ordersLabels.yes : ordersLabels.no
}

function addressText(address: DeliveryAddress | null) {
  if (!address) return displayValue(null)
  return [address.zone_name, address.details].filter(Boolean).join(" — ") || displayValue(null)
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

  // Previous data is kept during a reload, but only for the same order.
  const current = order && order.id === orderId ? order : undefined

  let content
  if (current && !error) {
    content = <OrderDetailsContent order={current} onChanged={refetch} />
  } else if (isLoading) {
    content = <LoadingState className="min-h-64" />
  } else if (error?.kind === "not_found") {
    content = (
      <EmptyState icon={SearchXIcon} title={d.notFoundTitle} description={d.notFoundDescription} />
    )
  } else if (error) {
    content = <ErrorState description={error.message} onRetry={refetch} isRetrying={isRetrying} />
  }

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 md:p-6">
      <BackLink />
      {content}
    </div>
  )
}

/** Section layout for a loaded order (exported for reuse in the grandma summary / print, ADM-21). */
export function OrderDetailsContent({ order, onChanged }: { order: OrderDetails; onChanged?: () => void }) {
  const itemColumns = useMemo(
    () =>
      itemCol.columns([
        itemCol.accessor("product_name", { header: fl.product, enableSorting: false }),
        itemCol.accessor("quantity", { header: fl.quantity, enableSorting: false }),
      ]),
    []
  )

  const isShipping = order.order_type === "shipping"
  const isEvent = order.order_type === "event"

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {/* Actions (ADM-20 / ADM-23) */}
      {onChanged && (
        <div className="lg:col-span-2">
          <OrderActionsBar order={order} onChanged={onChanged} />
        </div>
      )}

      {/* General */}
      <OrderSection title={d.sections.general} icon={InfoIcon} className="lg:col-span-2">
        <DescriptionList
          columns={2}
          items={[
            { label: fl.orderNumber, value: order.order_number },
            { label: fl.createdAt, value: formatDateTime(order.created_at) },
            { label: fl.type, value: <OrderTypeBadge orderType={order.order_type} /> },
            { label: fl.status, value: <OrderStatusBadge status={order.status} /> },
            { label: fl.paymentStatus, value: <PaymentStatusBadge status={order.payment_status} /> },
            { label: fl.scheduled, value: <ScheduledIndicator value={order.is_scheduled} /> },
            { label: fl.gift, value: <GiftIndicator value={order.is_gift} /> },
            { label: fl.updatedAt, value: formatDateTime(order.updated_at) },
          ]}
        />
      </OrderSection>

      {/* Customer */}
      <OrderSection title={d.sections.customer} icon={UserIcon}>
        <DescriptionList
          items={[
            { label: fl.name, value: order.customer.name },
            { label: fl.phone, value: <span dir="ltr">{order.customer.phone}</span> },
            {
              label: fl.address,
              value: addressText(order.delivery_address),
              hidden: isShipping || isEvent,
            },
          ]}
        />
      </OrderSection>

      {/* Grandma (admin-only operational info) */}
      <OrderSection title={d.sections.grandma} icon={UsersRoundIcon}>
        <DescriptionList
          items={[
            { label: fl.name, value: order.grandma.name },
            { label: fl.adminPhone, value: <span dir="ltr">{order.grandma.admin_phone}</span> },
            {
              label: fl.orderHours,
              value: `${displayValue(order.grandma.order_hours_from)} – ${displayValue(order.grandma.order_hours_to)}`,
            },
          ]}
        />
      </OrderSection>

      {/* Items (no prices until the financial contract is agreed) */}
      <OrderSection title={d.sections.items} icon={PackageIcon} className="lg:col-span-2">
        <DataTable columns={itemColumns} data={order.items} getRowId={(item) => item.product_id} />
      </OrderSection>

      {/* Local delivery (regular / scheduled) */}
      {!isShipping && !isEvent && (
        <OrderSection title={d.sections.delivery} icon={TruckIcon}>
          <DescriptionList
            items={[
              { label: fl.zone, value: displayValue(order.delivery_address?.zone_name) },
              { label: fl.address, value: displayValue(order.delivery_address?.details) },
              { label: fl.deliveryDate, value: formatDate(order.delivery_date) },
              { label: fl.deliveryPeriod, value: displayValue(order.delivery_period) },
            ]}
          />
        </OrderSection>
      )}

      {/* International shipping */}
      {isShipping && order.shipping && (
        <OrderSection title={d.sections.shipping} icon={PlaneIcon}>
          <DescriptionList
            columns={2}
            items={[
              {
                label: fl.country,
                value: displayValue(order.shipping.destination_country_name ?? order.shipping.destination_country_id),
              },
              { label: fl.city, value: displayValue(order.shipping.recipient_city) },
              { label: fl.recipient, value: displayValue(order.shipping.recipient_name) },
              { label: fl.recipientPhone, value: <span dir="ltr">{displayValue(order.shipping.recipient_phone)}</span> },
              { label: fl.shippingAddress, value: displayValue(order.shipping.shipping_address) },
              { label: fl.preferredShippingDate, value: formatDate(order.shipping.preferred_shipping_date) },
              { label: fl.shippingCompany, value: displayValue(order.shipping.shipping_company_name) },
              { label: fl.trackingNumber, value: <span dir="ltr">{displayValue(order.shipping.tracking_number)}</span> },
              { label: fl.shippingNotes, value: displayValue(order.shipping.shipping_notes) },
            ]}
          />
        </OrderSection>
      )}

      {/* Scheduled */}
      {order.is_scheduled && (
        <OrderSection title={d.sections.scheduled} icon={CalendarClockIcon}>
          <DescriptionList
            items={[
              { label: fl.deliveryDate, value: formatDate(order.delivery_date) },
              { label: fl.deliveryPeriod, value: displayValue(order.delivery_period) },
              { label: fl.prepareStartDate, value: formatDate(order.prepare_start_date) },
            ]}
          />
        </OrderSection>
      )}

      {/* Event */}
      {isEvent && order.event && (
        <OrderSection title={d.sections.event} icon={PartyPopperIcon}>
          <DescriptionList
            columns={2}
            items={[
              { label: fl.eventType, value: displayValue(order.event.event_type) },
              { label: fl.eventDate, value: formatDate(order.event.event_date) },
              { label: fl.eventTime, value: <span dir="ltr">{displayValue(order.event.event_time)}</span> },
              { label: fl.peopleCount, value: displayValue(order.event.people_count) },
              { label: fl.location, value: addressText(order.event.location) },
              { label: fl.contactPhone, value: <span dir="ltr">{displayValue(order.event.contact_phone)}</span> },
              { label: fl.deliveryDate, value: formatDate(order.delivery_date) },
              { label: fl.notes, value: displayValue(order.event.notes) },
            ]}
          />
        </OrderSection>
      )}

      {/* Gift */}
      {order.is_gift && order.gift && (
        <OrderSection title={d.sections.gift} icon={GiftIcon}>
          <DescriptionList
            columns={2}
            items={[
              { label: fl.recipient, value: displayValue(order.gift.recipient_name) },
              { label: fl.recipientPhone, value: <span dir="ltr">{displayValue(order.gift.recipient_phone)}</span> },
              { label: fl.address, value: addressText(order.gift.recipient_address), hidden: isShipping },
              { label: fl.packaging, value: displayValue(order.gift.packaging_type) },
              { label: fl.cardMessage, value: displayValue(order.gift.card_message) },
              { label: fl.sender, value: displayValue(order.gift.sender_name) },
              { label: fl.hideSender, value: yesNo(order.gift.hide_sender) },
            ]}
          />
        </OrderSection>
      )}

      {/* Payment (Backend values only) */}
      <OrderSection title={d.sections.payment} icon={CreditCardIcon}>
        <DescriptionList
          items={[
            { label: fl.paymentStatus, value: <PaymentStatusBadge status={order.payment_status} /> },
            {
              label: fl.paymentDeadline,
              value: (
                <span className="flex flex-col gap-1">
                  {formatDateTime(order.payment_deadline)}
                  {order.status === "awaiting_payment" && order.payment_deadline && (
                    <PaymentCountdown deadline={order.payment_deadline} />
                  )}
                </span>
              ),
              hidden: !order.payment_deadline,
            },
            {
              label: fl.paymentLink,
              hidden: !order.payment_url,
              value: order.payment_url && (
                <a
                  href={order.payment_url}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center gap-1 text-primary underline-offset-4 hover:underline"
                >
                  {fl.openPaymentLink}
                  <ExternalLinkIcon className="size-3.5" />
                </a>
              ),
            },
            { label: fl.canCancel, value: yesNo(order.can_cancel) },
          ]}
        />
      </OrderSection>

      {/* Reject / cancel reasons */}
      {(order.reject_reason || order.cancel_reason) && (
        <OrderSection title={d.sections.reasons} icon={CircleAlertIcon}>
          <DescriptionList
            items={[
              { label: fl.rejectReason, value: order.reject_reason, hidden: !order.reject_reason },
              { label: fl.cancelReason, value: order.cancel_reason, hidden: !order.cancel_reason },
            ]}
          />
        </OrderSection>
      )}

      {/* Grandma preparation summary (ADM-21) */}
      <GrandmaSummaryCard order={order} />
    </div>
  )
}
