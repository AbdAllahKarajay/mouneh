/**
 * @component GuestOnly
 * @module shared/auth
 * @purpose Route guard for /login and /register: a logged-in customer is redirected instead of seeing the form.
 * @data useAuthStore (persisted, read synchronously, so there is no flash of the form).
 * @rules Goes to ?redirect= when present (same-site paths only), otherwise to the home page. It also runs right after a
 *        successful login/registration, with the same target the auth hooks use.
 * @used-by router (/login, /register)
 */
import { Navigate, Outlet, useLocation } from "react-router-dom"
import { readReturnTo } from "./auth-redirect"
import { useAuthStore } from "./auth-store"
import { useSessionCache } from "./useSessionCache"

export function GuestOnly() {
  useSessionCache()
  const isLoggedIn = useAuthStore((s) => s.user !== null)
  const { search } = useLocation()
  return isLoggedIn ? <Navigate to={readReturnTo(search)} replace /> : <Outlet />
}
