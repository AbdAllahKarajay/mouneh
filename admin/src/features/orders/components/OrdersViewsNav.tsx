/**
 * @component OrdersViewsNav
 * @feature orders
 * @purpose Quick filters over the single orders table: all, scheduled, event, shipping, gift
 *          (concept §15 filtered views).
 * @props query (current filters), onSelect(update): applies the view filters + sort.
 * @rules Buttons, not routes: the views are filters on one table (ORDER_QUICK_VIEWS).
 *        Shared FilterBar look (website FilterTabs), the same bar as every other one in the dashboard.
 * @uses ORDER_QUICK_VIEWS, currentQuickView, FilterBar
 * @used-by OrdersPage
 */
import { ordersLabels } from "@/features/orders/labels"
import type { OrdersFilterUpdate } from "@/features/orders/hooks/useOrdersQueryParams"
import { ORDER_QUICK_VIEWS, currentQuickView } from "@/features/orders/lib/quick-views"
import type { OrdersQuery } from "@/features/orders/types/order-api.types"
import { FilterBar } from "@/shared/components/filter-bar/FilterBar"

export function OrdersViewsNav({
  query,
  onSelect,
}: {
  query: OrdersQuery
  onSelect: (update: OrdersFilterUpdate) => void
}) {
  const current = currentQuickView(query)

  return (
    <FilterBar
      label={ordersLabels.views.nav}
      items={ORDER_QUICK_VIEWS.map((view) => ({ id: view.id, label: ordersLabels.views[view.id] }))}
      value={current ?? undefined}
      onChange={(id) => {
        const view = ORDER_QUICK_VIEWS.find((v) => v.id === id)
        if (view) onSelect({ ...view.filters, sort: view.sort ?? "created_at_desc" })
      }}
    />
  )
}
