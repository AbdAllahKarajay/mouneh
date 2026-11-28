/**
 * @component HomeGate
 * @feature app
 * @purpose Landing route guard: shows the dashboard home when the admin has `dashboard.view`,
 *          otherwise sends them to the first section they may access (or 403 if none).
 * @rules Uses the same sidebar requirements as the navigation, so landing never contradicts it.
 * @uses usePermission, sidebarItems, AccessDeniedPage
 * @used-by router.tsx (index of /admin)
 */
import type { ReactNode } from "react"
import { Navigate } from "react-router-dom"

import { sidebarItems } from "@/app/config/sidebar-config"
import { AccessDeniedPage } from "@/app/pages/AccessDeniedPage"
import { ROUTES } from "@/app/router/paths"
import { usePermission } from "@/shared/hooks/usePermission"

export function HomeGate({ children }: { children: ReactNode }) {
  const { canAccess } = usePermission()
  const home = sidebarItems.find((item) => item.route === ROUTES.root)
  if (!home || canAccess(home)) return <>{children}</>

  const firstAllowed = sidebarItems.find((item) => item.route !== ROUTES.root && canAccess(item))
  return firstAllowed ? <Navigate to={firstAllowed.route} replace /> : <AccessDeniedPage />
}
