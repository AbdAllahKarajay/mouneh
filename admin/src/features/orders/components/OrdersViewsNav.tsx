/**
 * @component OrdersViewsNav
 * @feature orders
 * @purpose Switch between the unified orders table and its filtered views (ADM-22).
 * @props current: active view id.
 * @rules Links only; each view is guarded by its own route. The events view lives in its own
 *        sidebar section and is listed only when the admin has the events permission.
 * @uses ORDER_VIEWS, usePermission, NavLink
 * @used-by OrdersPage
 */
import { Link } from "react-router-dom"

import { PERMISSIONS } from "@/app/config/permissions-config"
import { ordersLabels } from "@/features/orders/labels"
import { ORDER_VIEWS, type OrdersViewId } from "@/features/orders/views/order-views"
import { cn } from "@/lib/utils"
import { usePermission } from "@/shared/hooks/usePermission"

const ORDER: OrdersViewId[] = ["all", "scheduled", "shipping", "gifts", "events"]

export function OrdersViewsNav({ current }: { current: OrdersViewId }) {
  const { can } = usePermission()
  const views = ORDER.filter((id) => id !== "events" || can(PERMISSIONS.eventsView)).map((id) => ORDER_VIEWS[id])

  return (
    <nav aria-label={ordersLabels.views.nav} className="-mx-1 overflow-x-auto pb-1">
      <ul className="flex w-max gap-1 rounded-lg bg-muted p-1">
        {views.map((view) => (
          <li key={view.id}>
            <Link
              to={view.route}
              aria-current={view.id === current ? "page" : undefined}
              className={cn(
                "inline-flex h-8 items-center rounded-md px-3 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground",
                view.id === current && "bg-background text-foreground shadow-sm"
              )}
            >
              {view.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
