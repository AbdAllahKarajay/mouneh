/**
 * @module orders-columns
 * @feature orders
 * @purpose Columns of the unified orders table (concept §15): order, customer, grandma, type,
 *          scheduled / gift flags, order date, delivery date, total, payment, status, action.
 * @rules - Display only (labels, badges, formatted Backend values). No status logic here.
 *        - Sorting is chosen in the filters (Swagger `sort` values), not by column headers.
 * @uses DataTableRowActions, status badges, type indicators
 * @used-by OrdersPage
 */
import { EyeIcon } from "lucide-react"
import { Link } from "react-router-dom"

import { orderDetailsPath } from "@/app/router/paths"
import { ordersLabels } from "@/features/orders/labels"
import type { OrderListItem } from "@/features/orders/types/order.types"
import { DataTableRowActions } from "@/shared/components/data-table/DataTableRowActions"
import { createDataTableColumnHelper } from "@/shared/components/data-table/data-table-features"
import { displayValue, formatDate, formatDateTime } from "@/shared/lib/format/date"
import { formatAmount } from "@/shared/lib/format/number"
import { OrderStatusBadge, PaymentStatusBadge } from "@/shared/order-display/OrderStatusBadges"
import { GiftIndicator, OrderTypeBadge, ScheduledIndicator } from "@/shared/order-display/OrderTypeIndicators"

const t = ordersLabels.table
const col = createDataTableColumnHelper<OrderListItem>()

const nowrap = (value: string) => <span className="whitespace-nowrap">{value}</span>

export function buildOrderColumns(navigate: (path: string) => void) {
  return col.columns([
    col.accessor("id", {
      header: t.orderNumber,
      enableSorting: false,
      cell: ({ getValue }) => (
        <Link to={orderDetailsPath(getValue())} className="font-medium text-primary underline-offset-4 hover:underline">
          #{getValue()}
        </Link>
      ),
    }),
    col.accessor("customer_name", {
      header: t.customer,
      enableSorting: false,
      cell: ({ getValue }) => displayValue(getValue()),
    }),
    col.accessor("grandma_name", { header: t.grandma, enableSorting: false }),
    col.accessor("order_type", {
      header: t.type,
      enableSorting: false,
      cell: ({ getValue }) => <OrderTypeBadge orderType={getValue()} />,
    }),
    col.accessor("is_scheduled", {
      header: t.scheduled,
      enableSorting: false,
      cell: ({ getValue }) => <ScheduledIndicator value={getValue()} />,
    }),
    col.accessor("is_gift", {
      header: t.gift,
      enableSorting: false,
      cell: ({ getValue }) => <GiftIndicator value={getValue()} />,
    }),
    col.accessor("created_at", {
      header: t.createdAt,
      enableSorting: false,
      cell: ({ getValue }) => nowrap(formatDateTime(getValue())),
    }),
    col.accessor("delivery_date", {
      header: t.deliveryDate,
      enableSorting: false,
      cell: ({ getValue }) => nowrap(formatDate(getValue())),
    }),
    col.accessor("total_amount", {
      header: t.total,
      enableSorting: false,
      cell: ({ getValue }) => <span className="tabular-nums">{formatAmount(getValue())}</span>,
    }),
    col.accessor("payment_status", {
      header: t.paymentStatus,
      enableSorting: false,
      cell: ({ getValue }) => <PaymentStatusBadge status={getValue()} />,
    }),
    col.accessor("status", {
      header: t.status,
      enableSorting: false,
      cell: ({ getValue }) => <OrderStatusBadge status={getValue()} />,
    }),
    col.display({
      id: "actions",
      header: () => <span className="sr-only">{t.viewDetails}</span>,
      cell: ({ row }) => (
        <DataTableRowActions
          actions={[{ label: t.viewDetails, icon: EyeIcon, onSelect: () => navigate(orderDetailsPath(row.original.id)) }]}
        />
      ),
    }),
  ])
}
