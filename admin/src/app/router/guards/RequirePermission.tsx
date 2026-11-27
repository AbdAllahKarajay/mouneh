/**
 * @component RequirePermission
 * @feature app
 * @purpose Route guard: renders the route only when the admin meets its access requirement,
 *          otherwise shows the 403 page in place.
 * @props requirement: { requiredPermission?, visibility? } — same shape as sidebar items.
 * @rules Hiding a sidebar item is not protection; every protected route uses this guard.
 *        NOT wired into the router yet: enabled in ADM-04 with RequireAuth.
 * @uses usePermission, AccessDeniedPage, Outlet
 * @used-by router.tsx (from ADM-04)
 */
import { Outlet } from "react-router-dom"

import { AccessDeniedPage } from "@/app/pages/AccessDeniedPage"
import { usePermission } from "@/shared/hooks/usePermission"
import type { AccessRequirement } from "@/shared/types/access"

export function RequirePermission({ requirement }: { requirement: AccessRequirement }) {
  const { canAccess } = usePermission()
  return canAccess(requirement) ? <Outlet /> : <AccessDeniedPage />
}
