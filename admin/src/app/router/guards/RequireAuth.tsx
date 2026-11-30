/**
 * @component RequireAuth
 * @feature app
 * @purpose Route guard: waits for the session check, then redirects to the login page
 *          when no admin is signed in.
 * @data Reads the auth status via useAuth.
 * @rules Keeps the requested location in `state.from` so login returns there.
 * @uses useAuth, Navigate, Outlet, LoadingState
 * @used-by router.tsx
 */
import { Navigate, Outlet, useLocation } from "react-router-dom"

import { ROUTES } from "@/app/router/paths"
import { LoadingState } from "@/shared/components/loading-state/LoadingState"
import { useAuth } from "@/shared/hooks/useAuth"

export function RequireAuth() {
  const { status } = useAuth()
  const location = useLocation()

  if (status === "loading") {
    return <LoadingState className="min-h-svh" />
  }
  if (status !== "authenticated") {
    return <Navigate to={ROUTES.login} replace state={{ from: location }} />
  }
  return <Outlet />
}
