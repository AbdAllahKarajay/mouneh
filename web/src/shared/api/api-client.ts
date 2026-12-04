/**
 * @service apiClient / apiRequest
 * @module shared/api
 * @purpose The single HTTP client for Part B (and A, when it migrates): Bearer JWT, automatic refresh, ErrorResponse → ApiError.
 * @data Tokens come from a session adapter registered by shared/auth (configureSession) — this module never imports auth.
 * @rules - Base URL from env (VITE_API_BASE_URL, default /api/v1).
 *        - On 401 (except public /auth/* calls) it refreshes once via POST /auth/refresh (single-flight per tab, and one
 *          tab at a time through Web Locks: reusing a rotated token revokes the whole family), then retries.
 *        - The session ends only when the server rejects the refresh token (401/403/422), never on a network/5xx failure.
 *        - POST /auth/logout needs a Bearer token: it may refresh too, and is retried with the rotated refresh token.
 *        - Lists are PaginatedResponse<T> = { data, meta }. IDs are strings.
 * @used-by shared/auth, feature api services
 *        - refreshSessionToken: the same single-flight refresh for callers outside axios (the Socket.IO handshake).
 * @spec swagger: bearerAuth, POST /auth/refresh (ADR-008), ErrorResponse, PageMeta
 */
import axios, { type AxiosRequestConfig } from "axios"
import type { AuthResponse, PageMeta } from "@/shared/types/api"
import { API_BASE_URL } from "./env"
import { toApiError } from "./api-error"

export type PaginatedResponse<T> = { data: T[]; meta: PageMeta }

declare module "axios" {
  interface AxiosRequestConfig {
    authenticated?: boolean
    sessionKey?: string | null
    retried?: boolean
  }
}

export type SessionAdapter = {
  getSessionKey: () => string | null
  getAccessToken: () => string | null
  getRefreshToken: () => string | null
  /** Re-reads the persisted session, in case another tab rotated the tokens. */
  syncFromStorage: () => void | Promise<void>
  /** Called with the rotated tokens after a successful refresh. */
  onRefreshed: (auth: AuthResponse) => void
  /** Called when the refresh token is rejected: the session is over. */
  onExpired: () => void
}

let session: SessionAdapter | null = null

export function configureSession(adapter: SessionAdapter) {
  session = adapter
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  paramsSerializer: { indexes: null },
  headers: { "Content-Type": "application/json" },
})

/** Bare client for /auth/refresh so the refresh call never loops through the interceptor. */
const refreshClient = axios.create({
  baseURL: API_BASE_URL,
  headers: { "Content-Type": "application/json" },
})

apiClient.interceptors.request.use((config) => {
  if (config.authenticated === false) return config
  const key = session?.getSessionKey() ?? null
  if (config.retried && config.sessionKey !== key) throw new Error("Session changed")
  config.sessionKey = key
  const token = session?.getAccessToken()
  if (token && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

const refreshes = new Map<string, Promise<string | null>>()

function refreshCustomerAccessToken(key: string, failedAuthorization: string) {
  const pending = refreshes.get(key)
  if (pending) return pending
  const next = refreshAccessToken(key, failedAuthorization).finally(() => refreshes.delete(key))
  refreshes.set(key, next)
  return next
}

async function refreshAccessToken(key: string, failedAuthorization: string): Promise<string | null> {
  const run = () => refreshUnderLock(key, failedAuthorization)
  return globalThis.navigator?.locks ? await navigator.locks.request("mouneh.auth.refresh", run) : run()
}

async function refreshUnderLock(key: string, failedAuthorization: string): Promise<string | null> {
  await session?.syncFromStorage()
  if (session?.getSessionKey() !== key) return null
  const current = session?.getAccessToken()
  if (current && `Bearer ${current}` !== failedAuthorization) return current // another tab already refreshed

  const refreshToken = session?.getRefreshToken()
  if (!refreshToken) return null
  try {
    const { data } = await refreshClient.post<AuthResponse>("/auth/refresh", {
      refresh_token: refreshToken,
    })
    if (session?.getSessionKey() !== key || session.getRefreshToken() !== refreshToken) return null
    session?.onRefreshed(data)
    return data.access_token
  } catch (err) {
    const status = axios.isAxiosError(err) ? err.response?.status : undefined
    if (session?.getSessionKey() === key && session.getRefreshToken() === refreshToken && (status === 401 || status === 403 || status === 422)) session.onExpired()
    return null
  }
}

apiClient.interceptors.response.use((response) => {
  if (response.config.sessionKey && response.config.sessionKey !== session?.getSessionKey()) throw new Error("Session changed")
  if (response.status === 204) response.data = undefined
  return response
}, async (error: unknown) => {
  if (!axios.isAxiosError(error) || !error.config) throw error
  const config = error.config
  const isLogout = config.url === "/auth/logout"
  const isPublicAuthCall = !isLogout && (config.url ?? "").startsWith("/auth/")

  const key = config.sessionKey
  if (key && key !== session?.getSessionKey()) throw new Error("Session changed")
  if (error.response?.status === 401 && key && !config.retried && !isPublicAuthCall && session?.getRefreshToken()) {
    config.retried = true
    const newToken = await refreshCustomerAccessToken(key, String(config.headers.Authorization ?? ""))
    if (key !== session?.getSessionKey() && session?.getSessionKey()) throw new Error("Session changed")
    if (newToken) {
      config.headers.Authorization = `Bearer ${newToken}`
      if (isLogout) config.data = JSON.stringify({ refresh_token: session.getRefreshToken() })
      return apiClient(config)
    }
  }
  throw error
})

/**
 * A fresh access token after the server refused `failedToken` (Socket.IO connect_error UNAUTHORIZED).
 * Reuses a refresh that another request or tab already made. null = no session, or the refresh token was rejected.
 */
export function refreshSessionToken(failedToken: string | null): Promise<string | null> {
  const key = session?.getSessionKey()
  if (!key || !session?.getRefreshToken()) return Promise.resolve(null)
  return refreshCustomerAccessToken(key, `Bearer ${failedToken ?? ""}`)
}

/** Sends a request and returns the response body, or throws ApiError. */
export async function apiRequest<T>(config: AxiosRequestConfig): Promise<T> {
  try {
    const response = await apiClient.request<T>(config)
    return response.data
  } catch (err) {
    throw toApiError(err)
  }
}
