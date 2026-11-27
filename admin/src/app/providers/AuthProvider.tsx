/**
 * @component AuthProvider
 * @feature app
 * @purpose Owns the admin session: restores it from the Backend on load, exposes login/logout,
 *          reacts to 401s, and feeds AccessContext to the permission system.
 * @data Uses authApi (features/auth). Session = Backend response only; nothing is faked.
 * @rules - 401 on any authenticated request clears the session → RequireAuth sends to login.
 *        - No refresh-token flow (not defined by the Backend).
 *        - Lives in app/ (composition root) so shared code never imports a feature.
 * @uses authApi, AuthReactContext, AccessReactContext, setUnauthorizedHandler
 * @used-by AppRoot
 */
import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react"
import { useLocation, useNavigate } from "react-router-dom"

import { ROUTES } from "@/app/router/paths"
import { authApi } from "@/features/auth/api/auth.api"
import { setUnauthorizedHandler } from "@/shared/lib/api/api-client"
import { toApiError, type ApiError } from "@/shared/lib/api/api-error"
import { AccessReactContext } from "@/shared/lib/auth/access-context"
import {
  AuthReactContext,
  type AuthContextValue,
  type LoginCredentials,
} from "@/shared/lib/auth/auth-context"
import type { AccessContext } from "@/shared/types/access"
import type { AuthSession, AuthStatus } from "@/shared/types/auth"

export function AuthProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate()
  const location = useLocation()
  const [session, setSession] = useState<AuthSession | null>(null)
  const [status, setStatus] = useState<AuthStatus>("loading")
  const [sessionError, setSessionError] = useState<ApiError | null>(null)

  // Restore the session once on load.
  useEffect(() => {
    let cancelled = false
    authApi
      .getSession()
      .then((restored) => {
        if (cancelled) return
        setSession(restored)
        setStatus("authenticated")
      })
      .catch((error: unknown) => {
        if (cancelled) return
        const apiError = toApiError(error)
        setSession(null)
        setStatus("anonymous")
        setSessionError(apiError.kind === "unauthorized" ? null : apiError)
      })
    return () => {
      cancelled = true
    }
  }, [])

  // Any authenticated request returning 401 ends the session.
  useEffect(() => {
    setUnauthorizedHandler(() => {
      setSession(null)
      setStatus("anonymous")
    })
    return () => setUnauthorizedHandler(null)
  }, [])

  const login = useCallback(async (credentials: LoginCredentials) => {
    const next = await authApi.login(credentials)
    setSession(next)
    setStatus("authenticated")
    setSessionError(null)
  }, [])

  const logout = useCallback(async () => {
    try {
      await authApi.logout()
    } finally {
      setSession(null)
      setStatus("anonymous")
      navigate(ROUTES.login, { replace: true })
    }
  }, [navigate])

  const requireLogin = useCallback(() => {
    if (status === "authenticated") return true
    navigate(ROUTES.login, { replace: true, state: { from: location } })
    return false
  }, [location, navigate, status])

  const authValue = useMemo<AuthContextValue>(
    () => ({
      status,
      session,
      user: session?.user ?? null,
      isLoggedIn: status === "authenticated",
      sessionError,
      login,
      logout,
      requireLogin,
    }),
    [login, logout, requireLogin, session, sessionError, status]
  )

  const access = useMemo<AccessContext | null>(
    () =>
      session
        ? { isSuperAdmin: session.role === "super_admin", permissions: session.permissions }
        : null,
    [session]
  )

  return (
    <AuthReactContext.Provider value={authValue}>
      <AccessReactContext.Provider value={access}>{children}</AccessReactContext.Provider>
    </AuthReactContext.Provider>
  )
}
