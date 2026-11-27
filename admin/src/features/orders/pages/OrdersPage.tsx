/**
 * @page OrdersPage
 * @feature orders
 * @purpose Unified orders table (ADM-10) and its filtered views (ADM-22: scheduled, events,
 *          shipping, gifts) — one page, one API, one table; a view only adds fixed filters,
 *          a default sort and its own columns.
 * @props view: which view the route opened (default "all").
 * @data useOrdersQueryParams (URL state + view fixed filters) → useOrders → ordersApi.list.
 * @rules - No mock data: real loading / error / empty states.
 *        - No business logic: statuses are displayed, never computed; no local filtering/paging.
 *        - Contract 5: `/admin/orders?customer=ID` opens the table filtered by customer.
 *        - Totals column is omitted until the financial fields are agreed (Contract 4).
 * @uses DataTable, OrdersFilters, OrdersViewsNav, buildOrderColumns, ORDER_VIEWS
 * @used-by part-b-routes.tsx (/admin/orders, /admin/orders/scheduled|shipping|gifts, /admin/events)
 * @spec concept.md §11.2, §11.3, §11.8 · IMPLEMENTATION_PLAN §8.4, §9
 */
import type { SortingState, Updater } from "@tanstack/react-table"
import { SearchXIcon, ShoppingBagIcon } from "lucide-react"
import { useEffect, useMemo, useState } from "react"
import { useNavigate } from "react-router-dom"

import { buildOrderColumns } from "@/features/orders/components/orders-columns"
import { OrdersFilters } from "@/features/orders/components/OrdersFilters"
import { OrdersViewsNav } from "@/features/orders/components/OrdersViewsNav"
import { ordersLabels } from "@/features/orders/labels"
import { useOrders } from "@/features/orders/hooks/useOrders"
import { ORDERS_PAGE_SIZES, useOrdersQueryParams } from "@/features/orders/hooks/useOrdersQueryParams"
import type { OrdersQuery, OrdersSortField } from "@/features/orders/types/order-api.types"
import { ORDER_VIEWS, type OrdersViewId } from "@/features/orders/views/order-views"
import { DataTable } from "@/shared/components/data-table/DataTable"
import { useDebouncedValue } from "@/shared/hooks/useDebouncedValue"

const t = ordersLabels.table

export function OrdersPage({ view: viewId = "all" }: { view?: OrdersViewId }) {
  const view = ORDER_VIEWS[viewId]
  const navigate = useNavigate()
  const { query, updateFilters, setSearch, setSorting, setPage, setLimit, resetFilters, hasFilters } =
    useOrdersQueryParams({ fixed: view.fixed, defaultSort: view.defaultSort })
  const { data, error, isLoading, isRetrying, refetch } = useOrders(query)

  // Search: local text, debounced into the URL (no-op when unchanged).
  const [searchText, setSearchText] = useState(query.search ?? "")
  const debouncedSearch = useDebouncedValue(searchText)
  useEffect(() => {
    setSearch(debouncedSearch)
  }, [debouncedSearch, setSearch])

  const columns = useMemo(() => buildOrderColumns(view.columns, navigate), [view.columns, navigate])
  const hiddenFilters = useMemo(() => Object.keys(view.fixed) as (keyof OrdersQuery)[], [view.fixed])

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
      <OrdersViewsNav current={viewId} />
      <DataTable
        columns={columns}
        data={data?.items ?? []}
        getRowId={(order) => order.id}
        isLoading={isLoading}
        error={error ? { description: error.message } : null}
        onRetry={refetch}
        isRetrying={isRetrying}
        emptyIcon={hasFilters ? SearchXIcon : ShoppingBagIcon}
        emptyTitle={hasFilters ? t.emptyFilteredTitle : (view.emptyTitle ?? t.emptyTitle)}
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
            hidden={hiddenFilters}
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
