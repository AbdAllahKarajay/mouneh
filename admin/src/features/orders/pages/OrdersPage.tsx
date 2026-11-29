/**
 * @page OrdersPage
 * @feature orders
 * @purpose The single orders table (concept §15): every order once, with quick views
 *          (scheduled, event, shipping, gift) and combinable filters — all server-side.
 * @data useOrdersQueryParams (URL state) → useOrders → ordersApi.list (GET /admin/orders).
 * @rules - Real loading / error / empty states; no local filtering, sorting or paging.
 *        - Contract C5: `/admin/orders?customer=ID` opens the table filtered by customer.
 * @uses DataTable, OrdersViewsNav, OrdersFilters, buildOrderColumns
 * @used-by part-b-routes.tsx (/admin/orders)
 * @spec concept.md §15 · swagger GET /admin/orders
 */
import { SearchXIcon, ShoppingBagIcon } from "lucide-react"
import { useMemo } from "react"
import { useNavigate } from "react-router-dom"

import { buildOrderColumns } from "@/features/orders/components/orders-columns"
import { OrdersFilters } from "@/features/orders/components/OrdersFilters"
import { OrdersViewsNav } from "@/features/orders/components/OrdersViewsNav"
import { useOrders } from "@/features/orders/hooks/useOrders"
import { ORDERS_PAGE_SIZES, useOrdersQueryParams } from "@/features/orders/hooks/useOrdersQueryParams"
import { ordersLabels } from "@/features/orders/labels"
import { DataTable } from "@/shared/components/data-table/DataTable"

const t = ordersLabels.table

export function OrdersPage() {
  const navigate = useNavigate()
  const { query, updateFilters, setPage, setLimit, resetFilters, hasFilters } = useOrdersQueryParams()
  const { data, error, isLoading, isRetrying, refetch } = useOrders(query)
  const columns = useMemo(() => buildOrderColumns(navigate), [navigate])

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 md:p-6">
      <OrdersViewsNav query={query} onSelect={updateFilters} />
      <DataTable
        columns={columns}
        data={data?.data ?? []}
        getRowId={(order) => order.id}
        isLoading={isLoading}
        error={error ? { description: error.message } : null}
        onRetry={refetch}
        isRetrying={isRetrying}
        emptyIcon={hasFilters ? SearchXIcon : ShoppingBagIcon}
        emptyTitle={hasFilters ? t.emptyFilteredTitle : t.emptyTitle}
        emptyDescription={hasFilters ? t.emptyFilteredDescription : undefined}
        filters={<OrdersFilters query={query} onChange={updateFilters} onReset={resetFilters} hasFilters={hasFilters} />}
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
