/**
 * @page OrdersPage
 * @feature orders
 * @purpose The single orders table (concept §15): every order once, with quick views
 *          (scheduled, event, shipping, gift) and combinable filters — all server-side.
 * @data useOrders (URL state + request) → ordersApi.list (GET /admin/orders).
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
import { ordersLabels } from "@/features/orders/labels"
import { DataTable } from "@/shared/components/data-table/DataTable"
import { PAGE_SIZES } from "@/shared/hooks/useListParams"

const t = ordersLabels.table

export function OrdersPage() {
  const navigate = useNavigate()
  const { query, updateFilters, setPage, setLimit, resetFilters, hasFilters, list, prefetchDetails } = useOrders()
  const { data, error, isLoading, isFetching, isRetrying, refetch } = list
  const columns = useMemo(() => buildOrderColumns(navigate), [navigate])

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 md:p-6">
      <OrdersViewsNav query={query} onSelect={updateFilters} />
      <DataTable
        columns={columns}
        data={data?.data ?? []}
        getRowId={(order) => order.id}
        onRowIntent={(order) => prefetchDetails(order.id)}
        isLoading={isLoading}
        isFetching={isFetching}
        error={error}
        onRetry={refetch}
        isRetrying={isRetrying}
        emptyIcon={hasFilters ? SearchXIcon : ShoppingBagIcon}
        emptyTitle={hasFilters ? t.emptyFilteredTitle : t.emptyTitle}
        emptyDescription={hasFilters ? t.emptyFilteredDescription : undefined}
        filters={<OrdersFilters query={query} onChange={updateFilters} onReset={resetFilters} hasFilters={hasFilters} />}
        pagination={
          data
            ? {
                page: query.page,
                pageSize: query.limit,
                total: data.meta.total,
                onPageChange: setPage,
                onPageSizeChange: setLimit,
                pageSizeOptions: PAGE_SIZES,
              }
            : undefined
        }
      />
    </div>
  )
}
