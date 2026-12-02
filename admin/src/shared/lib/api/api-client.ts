/**
 * @service apiClient
 * @feature shared
 * @purpose Shared HTTP client: base URL, Bearer auth, token refresh, logout, timeout and error
 *          normalization. Every API request in the app goes through `apiRequest`.
 * @rules - Auth transport per Swagger (ADR-008): `Authorization: Bearer <access_token>`.
 *          On 401 the client calls POST /auth/refresh once (one shared request for parallel
 *          failures), stores the rotated tokens and retries the original request once.
 *          If refresh fails the tokens are cleared and the registered 401 handler runs.
 *        - Tabs take turns refreshing (Web Locks) and re-read the stored token, so a rotated token
 *          is never reused.
 *        - A 403 calls the registered forbidden handler (the AuthProvider re-reads GET /me).
 *        - Tokens live only here (tokenStore). Feature services never see them.
 *        - The only endpoint paths here are the auth transport ones (refresh / logout);
 *          feature paths live in each feature's api/.
 *        - Without VITE_API_BASE_URL every call fails with ApiError("not_configured").
 * @uses axios, api-config, api-error, token-store, shared/types/api
 * @used-by feature API services (features/<feature>/api/*), AuthProvider
 */
import axios, { isCancel, type AxiosRequestConfig } from "axios"

import { apiConfig, isApiConfigured } from "@/shared/lib/api/api-config"
import { ApiError, toApiError } from "@/shared/lib/api/api-error"
import { normalizeIds } from "@/shared/lib/api/normalize-ids"
import { tokenStore } from "@/shared/lib/api/token-store"
import type { ApiSchema } from "@/shared/types/api"

export type AuthTokens = ApiSchema<"AuthResponse">

const AUTH_TRANSPORT = {
  refresh: "/auth/refresh",
  logout: "/auth/logout",
} as const
const REFRESH_LOCK = "mouneh.admin.refresh"

export const apiClient = axios.create({
  baseURL: apiConfig.baseUrl || undefined,
  timeout: apiConfig.timeoutMs,
  headers: { Accept: "application/json" },
})

apiClient.interceptors.request.use((config) => {
  const token = config.url === AUTH_TRANSPORT.refresh ? null : tokenStore.getAccessToken()
  if (token) config.headers.set("Authorization", `Bearer ${token}`)
  return config
})

apiClient.interceptors.response.use((response) => {
  response.data = normalizeIds(response.data)
  return response
})

type SessionHandler = () => void
let onUnauthorized: SessionHandler | null = null
let onForbidden: SessionHandler | null = null
let onUserChanged: SessionHandler | null = null

/** Registered by the AuthProvider: called when the session can no longer be refreshed. */
export function setUnauthorizedHandler(handler: SessionHandler | null) {
  onUnauthorized = handler
}

/** Registered by the AuthProvider: called after a 403 so the admin's permissions are re-read (ADR-026). */
export function setForbiddenHandler(handler: SessionHandler | null) {
  onForbidden = handler
}

/** Registered by the AuthProvider: a refresh returned a different user (signed in from another tab). */
export function setUserChangedHandler(handler: SessionHandler | null) {
  onUserChanged = handler
}

/** Stores the tokens of a successful login (or refresh). */
export function startSession(auth: AuthTokens) {
  sessionUserId = auth.user.id
  tokenStore.setTokens(auth)
}

/** True when a refresh token is stored, i.e. a session may be restored. */
export function hasStoredSession() {
  return tokenStore.getRefreshToken() !== null
}

let refreshInFlight: Promise<AuthTokens> | null = null
/** User of the running session, to notice another tab signing in as someone else. */
let sessionUserId: string | null = null

async function rotateTokens(): Promise<AuthTokens> {
  // Read inside the lock: another tab may have rotated the token while this one waited.
  const refreshToken = tokenStore.getRefreshToken()
  if (!refreshToken) throw new ApiError("unauthorized")
  try {
    const { data } = await apiClient.post<AuthTokens>(AUTH_TRANSPORT.refresh, { refresh_token: refreshToken })
    tokenStore.setTokens(data)
    const changed = sessionUserId !== null && sessionUserId !== data.user.id
    sessionUserId = data.user.id
    if (changed) onUserChanged?.()
    return data
  } catch (error) {
    const apiError = toApiError(error)
    // Only an auth rejection ends the session; network errors keep the stored token.
    if (isSessionRejected(apiError)) clearSession()
    throw apiError
  }
}

function isSessionRejected({ kind }: ApiError) {
  return kind === "unauthorized" || kind === "validation" || kind === "forbidden"
}

function clearSession() {
  sessionUserId = null
  tokenStore.clear()
}

/** Forgets the session of this tab only (another tab already signed out). */
export function forgetSession() {
  clearSession()
}

/** Rotates the refresh token. Parallel callers share one request; tabs take turns (Web Locks). */
export function refreshSession(): Promise<AuthTokens> {
  if (!isApiConfigured) return Promise.reject(new ApiError("not_configured"))
  refreshInFlight ??= (
    navigator.locks ? navigator.locks.request(REFRESH_LOCK, rotateTokens) : rotateTokens()
  ).finally(() => {
    refreshInFlight = null
  })
  return refreshInFlight
}

/** Revokes the refresh token on the Backend (best effort) and clears local tokens. */
export async function endSession() {
  // A refresh finishing later would store a new session after the logout.
  await refreshInFlight?.catch(() => undefined)
  const revoke = async () => {
    const refreshToken = tokenStore.getRefreshToken()
    if (refreshToken) await apiClient.post(AUTH_TRANSPORT.logout, { refresh_token: refreshToken })
  }
  try {
    if (isApiConfigured) {
      await revoke().catch(async (error: unknown) => {
        // The access token had expired: renew once so the refresh token is really revoked.
        if (toApiError(error).kind !== "unauthorized") throw error
        await refreshSession()
        await revoke()
      })
    }
  } catch {
    // The access token expires on its own within 15 minutes (ADR-008).
  } finally {
    clearSession()
  }
}

export type ApiRequestOptions = AxiosRequestConfig & {
  /** Do not try a token refresh or call the global 401 / 403 handlers (login, profile reads). */
  skipAuthRedirect?: boolean
}

export async function apiRequest<T>({ skipAuthRedirect, ...config }: ApiRequestOptions): Promise<T> {
  if (!isApiConfigured) {
    throw new ApiError("not_configured")
  }
  const sentToken = tokenStore.getAccessToken()
  try {
    const response = await apiClient.request<T>(config)
    return response.data
  } catch (error) {
    if (isCancel(error)) throw error
    const apiError = toApiError(error)
    if (apiError.kind === "forbidden" && !skipAuthRedirect) onForbidden?.()
    if (apiError.kind !== "unauthorized" || skipAuthRedirect) throw apiError

    try {
      // A request that failed after another one already renewed the token only needs a retry.
      const current = tokenStore.getAccessToken()
      if (current === null || current === sentToken) await refreshSession()
    } catch (refreshError) {
      const refreshApiError = toApiError(refreshError)
      if (isSessionRejected(refreshApiError)) {
        onUnauthorized?.()
        throw apiError
      }
      throw refreshApiError
    }

    try {
      const retried = await apiClient.request<T>(config)
      return retried.data
    } catch (retryError) {
      if (isCancel(retryError)) throw retryError
      const retryApiError = toApiError(retryError)
      if (retryApiError.kind === "forbidden") onForbidden?.()
      if (retryApiError.kind === "unauthorized") onUnauthorized?.()
      throw retryApiError
    }
  }
}
