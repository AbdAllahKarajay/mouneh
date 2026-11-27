/**
 * @page OrdersPage
 * @feature orders
 * @purpose Unified orders table: every order type in one list, with combinable filters,
 *          search, server-side sorting and pagination (ADM-10).
 * @data useOrdersQueryParams (URL state) → useOrders → ordersApi.list (PROPOSED contract).
 * @rules - No mock data: shows real loading / error / empty states.
 *        - No business logic: statuses are displayed, never computed; no local filtering/paging.
 *        - Contract 5: `/admin/orders?customer=ID` opens the table filtered by customer.
 *        - Totals column is omitted until the financial fields are agreed (Contract 4).
 * @uses DataTable, OrdersFilters, OrderStatusBadge, PaymentStatusBadge, OrderTypeBadge,
 *       ScheduledIndicator, GiftIndicator, DataTableRowActions
 * @used-by part-b-routes.tsx (/admin/orders)
 * @spec concept.md §11.2 · IMPLEMENTATION_PLAN §8.4
 */
import type { SortingState, Updater } from "@tanstack/react-table"
import { EyeIcon, SearchXIcon, ShoppingBagIcon } from "lucide-react"
import { useEffect, useMemo, useState } from "react"
import { Link, useNavigate } from "react-router-dom"

import { orderDetailsPath } from "@/app/router/paths"
import { OrderStatusBadge, PaymentStatusBadge } from "@/features/orders/components/OrderStatusBadges"
import {
  GiftIndicator,
  OrderTypeBadge,
  ScheduledIndicator,
} from "@/features/orders/components/OrderTypeIndicators"
import { OrdersFilters } from "@/features/orders/components/OrdersFilters"
import { ordersLabels } from "@/features/orders/labels"
import { useOrders } from "@/features/orders/hooks/useOrders"
import { ORDERS_PAGE_SIZES, useOrdersQueryParams } from "@/features/orders/hooks/useOrdersQueryParams"
import type { OrdersSortField } from "@/features/orders/types/order-api.types"
import type { Order } from "@/features/orders/types/order.types"
import { DataTable } from "@/shared/components/data-table/DataTable"
import { DataTableColumnHeader } from "@/shared/components/data-table/DataTableColumnHeader"
import { DataTableRowActions } from "@/shared/components/data-table/DataTableRowActions"
import { createDataTableColumnHelper } from "@/shared/components/data-table/data-table-features"
import { useDebouncedValue } from "@/shared/hooks/useDebouncedValue"
import { formatDate, formatDateTime } from "@/shared/lib/format/date"

const t = ordersLabels.table
const col = createDataTableColumnHelper<Order>()

export function OrdersPage() {
  const navigate = useNavigate()
  const { query, updateFilters, setSearch, setSorting, setPage, setLimit, resetFilters, hasFilters } =
    useOrdersQueryParams()
  const { data, error, isLoading, isRetrying, refetch } = useOrders(query)

  // Search: local text, debounced into the URL (no-op when unchanged).
  const [searchText, setSearchText] = useState(query.search ?? "")
  const debouncedSearch = useDebouncedValue(searchText)
  useEffect(() => {
    setSearch(debouncedSearch)
  }, [debouncedSearch, setSearch])

  const columns = useMemo(
    () =>
      col.columns([
        col.accessor("order_number", {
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
        col.accessor("customer_name", { header: t.customer, enableSorting: false }),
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
          id: "created_at",
          header: ({ column }) => <DataTableColumnHeader column={column} title={t.createdAt} />,
          cell: ({ getValue }) => <span className="whitespace-nowrap">{formatDateTime(getValue())}</span>,
        }),
        col.accessor("delivery_date", {
          id: "delivery_date",
          header: ({ column }) => <DataTableColumnHeader column={column} title={t.deliveryDate} />,
          cell: ({ getValue }) => <span className="whitespace-nowrap">{formatDate(getValue())}</span>,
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
              actions={[
                {
                  label: t.viewDetails,
                  icon: EyeIcon,
                  onSelect: () => navigate(orderDetailsPath(row.original.id)),
                },
              ]}
            />
          ),
        }),
      ]),
    [navigate]
  )

  const sorting = useMemo<SortingState>(
    () => (query.sort_by ? [{ id: query.sort_by, desc: query.sort_dir !== "asc" }] : []),
    [query.sort_by, query.sort_dir]
  )

  function handleSortingChange(updater: Updater<SortingState>) {
    const next = typeof updater === "function" ? updater(sorting) : updater
    const first = next[0]
    setSorting(first?.id as OrdersSortField | undefined, first ? (first.desc ? "desc" : "asc") : undefined)
  }

  function handleReset() {
    setSearchText("")
    resetFilters()
  }

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 md:p-6">
      <DataTable
        columns={columns}
        data={data?.items ?? []}
        getRowId={(order) => order.id}
        isLoading={isLoading}
        error={error ? { description: error.message } : null}
        onRetry={refetch}
        isRetrying={isRetrying}
        emptyIcon={hasFilters ? SearchXIcon : ShoppingBagIcon}
        emptyTitle={hasFilters ? t.emptyFilteredTitle : t.emptyTitle}
        emptyDescription={hasFilters ? t.emptyFilteredDescription : undefined}
        search={{
          value: searchText,
          onChange: setSearchText,
          placeholder: ordersLabels.filters.searchPlaceholder,
        }}
        filters={
          <OrdersFilters
            query={query}
            onChange={updateFilters}
            onReset={handleReset}
            hasFilters={hasFilters}
          />
        }
        sorting={sorting}
        onSortingChange={handleSortingChange}
        pagination={
          data
            ? {
                page: data.meta.page,
                pageSize: data.meta.limit,
                total: data.meta.total,
                onPageChange: setPage,
                onPageSizeChange: setLimit,
                pageSizeOptions: ORDERS_PAGE_SIZES,
              }
            : undefined
        }
      />
    </div>
  )
}
