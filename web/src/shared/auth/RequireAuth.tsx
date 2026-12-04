/**
 * @component RequireAuth
 * @module shared/auth
 * @purpose Route guard: a visitor gets the `guest` screen when given, otherwise goes to /login with the current page as return target.
 * @rules Also covers logging out (or an expired session) while a guarded page is open.
 * @used-by router (/checkout, subscriptions checkout; /account/* and /notifications with GuestPage)
 * @spec concept.md §3.8
 */
import type { ReactNode } from "react"
import { Navigate, Outlet, useLocation } from "react-router-dom"
import { AUTH_PATHS, withReturnTo } from "./auth-redirect"
import { useAuthStore } from "./auth-store"
import { useSessionCache } from "./useSessionCache"
import { useScrollTopOnNavigate } from "@/shared/lib/useScrollTopOnNavigate"

export function RequireAuth({ guest }: { guest?: ReactNode }) {
  useSessionCache()
  useScrollTopOnNavigate()
  const isLoggedIn = useAuthStore((s) => s.user !== null)
  const { pathname, search } = useLocation()
  if (isLoggedIn) return <Outlet />
  return guest ?? <Navigate to={withReturnTo(AUTH_PATHS.login, pathname + search)} replace />
}
