/**
 * @hook useAuth
 * @module shared/auth
 * @purpose Contract #2 (B → A): the customer session for any page or component.
 * @data useAuthStore (persisted) + authApi.login / authApi.logout.
 * @returns user, status, isLoggedIn, requireLogin(returnTo?), login(body), logout(), startSession(auth)
 * @rules - requireLogin(): true when logged in; otherwise navigates to /login?redirect=<current page> and returns false.
 *          Use it before "اشترك الآن" and Checkout — NOT before "أضف للسلة" (guest cart, س14).
 *        - logout also clears the form drafts of this tab (shared/lib/form-draft).
 *        - login/logout throw ApiError (shared/api) — forms show error.message / fieldErrors.
 *        - Must be used inside the router (uses useNavigate / useLocation).
 * @used-by HeaderActions, features/auth, checkout, A pages (subscribe button)
 * @spec concept.md §3.8 · swagger /auth/login, /auth/logout · work-split contract #2
 */
import { useCallback } from "react"
import { useLocation, useNavigate } from "react-router-dom"
import { clearDrafts } from "@/shared/lib/form-draft"
import type { AuthResponse, LoginRequest, User } from "@/shared/types/api"
import { authApi } from "./auth-api"
import { AUTH_PATHS, withReturnTo } from "./auth-redirect"
import { useAuthStore } from "./auth-store"

export type AuthStatus = "authenticated" | "guest"

export type UseAuthResult = {
  user: User | null
  status: AuthStatus
  isLoggedIn: boolean
  requireLogin: (returnTo?: string) => boolean
  login: (body: LoginRequest) => Promise<User>
  logout: () => Promise<void>
  startSession: (auth: AuthResponse) => void
}

export async function signOut() {
  const { refreshToken, sessionKey, endSession } = useAuthStore.getState()
  try {
    if (refreshToken) await authApi.logout(refreshToken)
  } catch {
    // End the local session even if the server is unreachable.
  } finally {
    if (useAuthStore.getState().sessionKey === sessionKey) {
      clearDrafts() // a chosen logout leaves nothing typed behind
      endSession()
    }
  }
}

export function useAuth(): UseAuthResult {
  const user = useAuthStore((s) => s.user)
  const startSession = useAuthStore((s) => s.startSession)
  const navigate = useNavigate()
  const location = useLocation()
  const isLoggedIn = user !== null

  const requireLogin = useCallback(
    (returnTo?: string) => {
      if (isLoggedIn) return true
      const target = returnTo ?? `${location.pathname}${location.search}`
      navigate(withReturnTo(AUTH_PATHS.login, target))
      return false
    },
    [isLoggedIn, location.pathname, location.search, navigate],
  )

  const login = useCallback(
    async (body: LoginRequest) => {
      const auth = await authApi.login(body)
      startSession(auth)
      return auth.user
    },
    [startSession],
  )

  return {
    user,
    status: isLoggedIn ? "authenticated" : "guest",
    isLoggedIn,
    requireLogin,
    login,
    logout: signOut,
    startSession,
  }
}
