/**
 * @component RequireAuth
 * @module shared/auth
 * @purpose Route guard: a visitor is sent to /login with the current page as return target.
 * @rules Also covers logging out (or an expired session) while a guarded page is open.
 * @used-by router (/checkout, /account/*)
 * @spec concept.md §3.8
 */
import { Navigate, Outlet, useLocation } from "react-router-dom"
import { AUTH_PATHS, withReturnTo } from "./auth-redirect"
import { useAuthStore } from "./auth-store"
import { useSessionCache } from "./useSessionCache"

export function RequireAuth() {
  useSessionCache()
  const isLoggedIn = useAuthStore((s) => s.user !== null)
  const { pathname, search } = useLocation()
  return isLoggedIn ? <Outlet /> : <Navigate to={withReturnTo(AUTH_PATHS.login, pathname + search)} replace />
}
