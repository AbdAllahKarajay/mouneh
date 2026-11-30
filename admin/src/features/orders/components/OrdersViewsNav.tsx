/**
 * @component OrdersViewsNav
 * @feature orders
 * @purpose Quick filters over the single orders table: all, scheduled, event, shipping, gift
 *          (concept §15 filtered views).
 * @props query (current filters), onSelect(update): applies the view filters + sort.
 * @rules Buttons, not routes: the views are filters on one table (ORDER_QUICK_VIEWS).
 * @uses ORDER_QUICK_VIEWS, currentQuickView
 * @used-by OrdersPage
 */
import { ordersLabels } from "@/features/orders/labels"
import type { OrdersFilterUpdate } from "@/features/orders/hooks/useOrdersQueryParams"
import { ORDER_QUICK_VIEWS, currentQuickView } from "@/features/orders/lib/quick-views"
import type { OrdersQuery } from "@/features/orders/types/order-api.types"
import { cn } from "@/lib/utils"

export function OrdersViewsNav({
  query,
  onSelect,
}: {
  query: OrdersQuery
  onSelect: (update: OrdersFilterUpdate) => void
}) {
  const current = currentQuickView(query)

  return (
    <nav aria-label={ordersLabels.views.nav} className="-mx-1 overflow-x-auto pb-1">
      <ul className="flex w-max gap-1 rounded-lg bg-muted p-1">
        {ORDER_QUICK_VIEWS.map((view) => (
          <li key={view.id}>
            <button
              type="button"
              aria-pressed={view.id === current}
              onClick={() => onSelect({ ...view.filters, sort: view.sort ?? "created_at_desc" })}
              className={cn(
                "inline-flex h-8 items-center rounded-md px-3 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground",
                view.id === current && "bg-background text-foreground shadow-sm"
              )}
            >
              {ordersLabels.views[view.id]}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  )
}
