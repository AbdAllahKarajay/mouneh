/**
 * @module orders-columns
 * @feature orders
 * @purpose Every column the unified orders table and its filtered views can show, built once.
 * @rules - Display only (labels, badges, formatted Backend values). No status logic here.
 *        - Type-specific extras (event / shipping / gift / items) are optional on list rows:
 *          a missing value renders "—".
 *        - Sortable (server-side): createdAt, deliveryDate, prepareStartDate.
 * @uses DataTableColumnHeader, DataTableRowActions, status badges, type indicators
 * @used-by OrdersPage, ORDER_VIEWS
 */
import { EyeIcon } from "lucide-react"
import { Link } from "react-router-dom"

import { orderDetailsPath } from "@/app/router/paths"
import { OrderStatusBadge, PaymentStatusBadge } from "@/features/orders/components/OrderStatusBadges"
import {
  GiftIndicator,
  OrderTypeBadge,
  ScheduledIndicator,
} from "@/features/orders/components/OrderTypeIndicators"
import { ordersLabels } from "@/features/orders/labels"
import type { OrderListItem } from "@/features/orders/types/order-api.types"
import { DataTableColumnHeader } from "@/shared/components/data-table/DataTableColumnHeader"
import { DataTableRowActions } from "@/shared/components/data-table/DataTableRowActions"
import { createDataTableColumnHelper } from "@/shared/components/data-table/data-table-features"
import { displayValue, formatDate, formatDateTime } from "@/shared/lib/format/date"

const t = ordersLabels.table
const vc = ordersLabels.views.columns
const col = createDataTableColumnHelper<OrderListItem>()

const nowrap = (value: string) => <span className="whitespace-nowrap">{value}</span>
const ltr = (value: string) => <span dir="ltr">{value}</span>

function buildAllColumns(navigate: (path: string) => void) {
  return {
    orderNumber: col.accessor("order_number", {
      header: t.orderNumber,
      enableSorting: false,
      cell: ({ row }) => (
        <Link
          to={orderDetailsPath(row.original.id)}
          className="font-medium text-primary underline-offset-4 hover:underline"
        >
          {row.original.order_number}
        </Link>
      ),
    }),
    customer: col.accessor("customer_name", { header: t.customer, enableSorting: false }),
    sender: col.accessor("customer_name", { id: "sender", header: vc.sender, enableSorting: false }),
    grandma: col.accessor("grandma_name", { header: t.grandma, enableSorting: false }),
    type: col.accessor("order_type", {
      header: t.type,
      enableSorting: false,
      cell: ({ getValue }) => <OrderTypeBadge orderType={getValue()} />,
    }),
    scheduled: col.accessor("is_scheduled", {
      header: t.scheduled,
      enableSorting: false,
      cell: ({ getValue }) => <ScheduledIndicator value={getValue()} />,
    }),
    gift: col.accessor("is_gift", {
      header: t.gift,
      enableSorting: false,
      cell: ({ getValue }) => <GiftIndicator value={getValue()} />,
    }),
    createdAt: col.accessor("created_at", {
      id: "created_at",
      header: ({ column }) => <DataTableColumnHeader column={column} title={t.createdAt} />,
      cell: ({ getValue }) => nowrap(formatDateTime(getValue())),
    }),
    deliveryDate: col.accessor("delivery_date", {
      id: "delivery_date",
      header: ({ column }) => <DataTableColumnHeader column={column} title={t.deliveryDate} />,
      cell: ({ getValue }) => nowrap(formatDate(getValue())),
    }),
    prepareStartDate: col.accessor("prepare_start_date", {
      id: "prepare_start_date",
      header: ({ column }) => <DataTableColumnHeader column={column} title={vc.prepareStartDate} />,
      cell: ({ getValue }) => nowrap(formatDate(getValue())),
    }),
    items: col.display({
      id: "items",
      header: vc.items,
      cell: ({ row }) =>
        displayValue(row.original.items?.map((item) => `${item.product_name} × ${item.quantity}`).join("، ")),
    }),
    eventType: col.display({
      id: "event_type",
      header: vc.eventType,
      cell: ({ row }) => displayValue(row.original.event?.event_type),
    }),
    eventDate: col.display({
      id: "event_date",
      header: vc.eventDate,
      cell: ({ row }) => nowrap(formatDate(row.original.event?.event_date)),
    }),
    eventTime: col.display({
      id: "event_time",
      header: vc.eventTime,
      cell: ({ row }) => ltr(displayValue(row.original.event?.event_time)),
    }),
    peopleCount: col.display({
      id: "people_count",
      header: vc.peopleCount,
      cell: ({ row }) => displayValue(row.original.event?.people_count),
    }),
    country: col.display({
      id: "country",
      header: vc.country,
      cell: ({ row }) =>
        displayValue(row.original.shipping?.destination_country_name ?? row.original.shipping?.destination_country_id),
    }),
    recipient: col.display({
      id: "recipient",
      header: vc.recipient,
      cell: ({ row }) =>
        displayValue(row.original.gift?.recipient_name ?? row.original.shipping?.recipient_name),
    }),
    preferredShippingDate: col.display({
      id: "preferred_shipping_date",
      header: vc.preferredShippingDate,
      cell: ({ row }) => nowrap(formatDate(row.original.shipping?.preferred_shipping_date)),
    }),
    shippingCompany: col.display({
      id: "shipping_company",
      header: vc.shippingCompany,
      cell: ({ row }) => displayValue(row.original.shipping?.shipping_company_name),
    }),
    trackingNumber: col.display({
      id: "tracking_number",
      header: vc.trackingNumber,
      cell: ({ row }) => ltr(displayValue(row.original.shipping?.tracking_number)),
    }),
    packaging: col.display({
      id: "packaging",
      header: vc.packaging,
      cell: ({ row }) => displayValue(row.original.gift?.packaging_type),
    }),
    cardMessage: col.display({
      id: "card_message",
      header: vc.cardMessage,
      cell: ({ row }) =>
        row.original.gift ? (row.original.gift.card_message ? ordersLabels.yes : ordersLabels.no) : "—",
    }),
    payment: col.accessor("payment_status", {
      header: t.paymentStatus,
      enableSorting: false,
      cell: ({ getValue }) => <PaymentStatusBadge status={getValue()} />,
    }),
    status: col.accessor("status", {
      header: t.status,
      enableSorting: false,
      cell: ({ getValue }) => <OrderStatusBadge status={getValue()} />,
    }),
    actions: col.display({
      id: "actions",
      header: () => <span className="sr-only">{t.viewDetails}</span>,
      cell: ({ row }) => (
        <DataTableRowActions
          actions={[{ label: t.viewDetails, icon: EyeIcon, onSelect: () => navigate(orderDetailsPath(row.original.id)) }]}
        />
      ),
    }),
  }
}

export type OrderColumnId = keyof ReturnType<typeof buildAllColumns>

export function buildOrderColumns(ids: readonly OrderColumnId[], navigate: (path: string) => void) {
  const all = buildAllColumns(navigate)
  return ids.map((id) => all[id])
}
