/**
 * @component AuthProvider
 * @feature app
 * @purpose Owns the admin session: restores it on load (stored refresh token → POST /auth/refresh),
 *          exposes login/logout, reacts to an expired session, and feeds AccessContext to the
 *          permission system.
 * @data Uses authApi (features/auth). Session = Backend response, except the DEV-ONLY preview
 *       session (approved exception, `npm run dev` + VITE_DEV_PREVIEW_ROLE only, never in builds).
 * @rules - Token refresh lives in the api-client; when it fails the client calls the 401 handler,
 *          which clears the session → RequireAuth sends to login.
 *        - Permissions come from GET /me: read on dashboard entry (restore / login) and re-read
 *          after any 403 (ADR-026) or when the tab is shown again, one reload at a time.
 *        - The query cache is cleared on login, logout, an ended session and a changed user.
 *        - Lives in app/ (composition root) so shared code never imports a feature.
 * @uses authApi, getDevPreviewSession, AuthReactContext, AccessReactContext, setUnauthorizedHandler
 * @used-by AppRoot
 */
import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react"
import { useLocation, useNavigate } from "react-router-dom"

import { getDevPreviewSession } from "@/app/providers/dev-preview-session"
import { ROUTES } from "@/app/router/paths"
import { authApi } from "@/features/auth/api/auth.api"
import {
  forgetSession,
  setForbiddenHandler,
  setUnauthorizedHandler,
  setUserChangedHandler,
} from "@/shared/lib/api/api-client"
import { toApiError, type ApiError } from "@/shared/lib/api/api-error"
import { AccessReactContext } from "@/shared/lib/auth/access-context"
import {
  AuthReactContext,
  type AuthContextValue,
  type LoginCredentials,
} from "@/shared/lib/auth/auth-context"
import { REFRESH_TOKEN_KEY } from "@/shared/lib/api/token-store"
import { resetCache } from "@/shared/lib/query/query-client"
import type { AccessContext } from "@/shared/types/access"
import type { AuthSession, AuthStatus } from "@/shared/types/auth"

const PROFILE_RELOAD_MS = 30_000

export function AuthProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate()
  const location = useLocation()
  // DEV-ONLY preview session (approved exception, see dev-preview-session.ts). Always null in builds.
  const [devPreview] = useState(getDevPreviewSession)
  const isDevPreview = devPreview !== null
  const [session, setSession] = useState<AuthSession | null>(devPreview)
  const [status, setStatus] = useState<AuthStatus>(isDevPreview ? "authenticated" : "loading")
  const [sessionError, setSessionError] = useState<ApiError | null>(null)

  // Restore the session once on load (skipped in dev preview).
  useEffect(() => {
    if (isDevPreview) return
    let cancelled = false
    authApi
      .restore()
      .then((restored) => {
        if (cancelled) return
        setSession(restored)
        setStatus(restored ? "authenticated" : "anonymous")
      })
      .catch((error: unknown) => {
        if (cancelled) return
        const apiError = toApiError(error)
        setSession(null)
        setStatus("anonymous")
        setSessionError(apiError.kind === "unauthorized" || apiError.kind === "validation" ? null : apiError)
      })
    return () => {
      cancelled = true
    }
  }, [isDevPreview])

  // Any authenticated request returning 401 ends the session.
  useEffect(() => {
    const end = () => {
      setSession(null)
      setStatus("anonymous")
      resetCache()
    }
    setUnauthorizedHandler(end)
    // Signing out in another tab removes the stored token: this tab follows.
    const onStorage = (event: StorageEvent) => {
      if (isDevPreview || event.key !== REFRESH_TOKEN_KEY || event.newValue !== null) return
      forgetSession()
      end()
    }
    window.addEventListener("storage", onStorage)
    return () => {
      setUnauthorizedHandler(null)
      window.removeEventListener("storage", onStorage)
    }
  }, [isDevPreview])

  // Another tab signed in as someone else: drop the old user's data and read the new profile.
  useEffect(() => {
    setUserChangedHandler(() => {
      // "loading" unmounts every page, so nothing of the previous user stays on screen.
      setStatus("loading")
      setSession(null)
      resetCache()
      void authApi
        .reload()
        .then((next) => {
          setSession(next)
          setStatus("authenticated")
        })
        .catch(() => {
          setSession(null)
          setStatus("anonymous")
        })
    })
    return () => setUserChangedHandler(null)
  }, [])

  const signedIn = status === "authenticated"
  // A 403 may mean the admin's permissions changed: re-read the profile (one reload at a time).
  useEffect(() => {
    if (isDevPreview || !signedIn) return
    let reloading = false
    let lastReload = Date.now()
    const reload = () => {
      if (reloading) return
      reloading = true
      lastReload = Date.now()
      authApi
        .reload()
        .then(setSession)
        .catch(() => undefined)
        .finally(() => {
          reloading = false
        })
    }
    // Newly granted permissions give no 403, so they are also read when the tab gets focus again.
    const onFocus = () => {
      if (document.visibilityState === "visible" && Date.now() - lastReload > PROFILE_RELOAD_MS) reload()
    }
    setForbiddenHandler(reload)
    document.addEventListener("visibilitychange", onFocus)
    return () => {
      setForbiddenHandler(null)
      document.removeEventListener("visibilitychange", onFocus)
    }
  }, [isDevPreview, signedIn])

  const login = useCallback(
    async (credentials: LoginCredentials) => {
      // Dev preview: re-enter the preview session without calling the API.
      const next = devPreview ?? (await authApi.login(credentials))
      resetCache()
      setSession(next)
      setStatus("authenticated")
      setSessionError(null)
    },
    [devPreview]
  )

  const logout = useCallback(async () => {
    try {
      if (!isDevPreview) await authApi.logout()
    } finally {
      setSession(null)
      setStatus("anonymous")
      resetCache()
      navigate(ROUTES.login, { replace: true })
    }
  }, [isDevPreview, navigate])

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
      isDevPreview,
      sessionError,
      login,
      logout,
      requireLogin,
    }),
    [isDevPreview, login, logout, requireLogin, session, sessionError, status]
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
