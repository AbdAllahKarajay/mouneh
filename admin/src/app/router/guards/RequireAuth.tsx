/**
 * @component RequireAuth
 * @feature app
 * @purpose Route guard: redirects to the login page when no admin is signed in.
 * @data Reads AccessContext via useAccess (null = not signed in).
 * @rules Keeps the requested location in `state.from` so login can return there (ADM-04).
 *        NOT wired into the router yet: enabled in ADM-04 together with the real login,
 *        because no fake session is allowed (decision 2026-11-27).
 * @uses useAccess, Navigate, Outlet
 * @used-by router.tsx (from ADM-04)
 */
import { Navigate, Outlet, useLocation } from "react-router-dom"

import { ROUTES } from "@/app/router/paths"
import { useAccess } from "@/shared/hooks/usePermission"

export function RequireAuth() {
  const access = useAccess()
  const location = useLocation()

  if (!access) {
    return <Navigate to={ROUTES.login} replace state={{ from: location }} />
  }
  return <Outlet />
}
