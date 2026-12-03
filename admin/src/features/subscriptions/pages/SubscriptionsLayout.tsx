import type { ReactNode } from "react"
import { Navigate, NavLink, Outlet } from "react-router-dom"

import { PERMISSIONS } from "@/app/config/permissions-config"
import { ROUTES } from "@/app/router/paths"
import { subscriptionLabels as L } from "@/features/subscriptions/labels"
import { cn } from "@/lib/utils"
import { usePermission } from "@/shared/hooks/usePermission"

const links = [
  { route: ROUTES.subscriptions, label: L.subscriptions, permission: PERMISSIONS.subscriptionsView, end: true },
  { route: ROUTES.subscriptionPlans, label: L.plans, permission: PERMISSIONS.subscriptionsView },
  { route: ROUTES.subscriptionDeliveries, label: L.deliveries, permission: PERMISSIONS.subscriptionsViewDeliveries },
  { route: ROUTES.subscriptionCancellations, label: L.cancellations, permission: PERMISSIONS.subscriptionsView },
]

export function SubscriptionsLayout() {
  const { can } = usePermission()
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-5 p-4 md:p-6">
      <header className="space-y-3">
        <h1 className="text-xl font-semibold md:text-2xl">{L.title}</h1>
        <nav aria-label={L.title} className="flex flex-wrap gap-1 border-b">
          {links.filter(({ permission }) => can(permission)).map(({ route, label, end }) => (
            <NavLink key={route} to={route} end={end}
              className={({ isActive }) => cn(
                "rounded-t-md border-b-2 px-3 py-2 text-sm font-medium hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring",
                isActive ? "border-primary text-primary" : "border-transparent text-muted-foreground",
              )}>{label}</NavLink>
          ))}
        </nav>
      </header>
      <Outlet />
    </div>
  )
}

export function SubscriptionIndex({ children }: { children: ReactNode }) {
  const { can } = usePermission()
  return can(PERMISSIONS.subscriptionsView) ? children : <Navigate to={ROUTES.subscriptionDeliveries} replace />
}
