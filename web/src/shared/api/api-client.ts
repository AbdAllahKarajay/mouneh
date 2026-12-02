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
 * @spec swagger: bearerAuth, POST /auth/refresh (ADR-008), ErrorResponse, PageMeta
 */
import axios, { type AxiosRequestConfig, type InternalAxiosRequestConfig } from "axios"
import type { AuthResponse, PageMeta } from "@/shared/types/api"
import { API_BASE_URL } from "./env"
import { toApiError } from "./api-error"

export type PaginatedResponse<T> = { data: T[]; meta: PageMeta }

export type SessionAdapter = {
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
  headers: { "Content-Type": "application/json" },
})

/** Bare client for /auth/refresh so the refresh call never loops through the interceptor. */
const refreshClient = axios.create({
  baseURL: API_BASE_URL,
  headers: { "Content-Type": "application/json" },
})

apiClient.interceptors.request.use((config) => {
  const token = session?.getAccessToken()
  if (token && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

let refreshing: Promise<string | null> | null = null

async function refreshAccessToken(failedAuthorization: string): Promise<string | null> {
  const run = () => refreshUnderLock(failedAuthorization)
  return navigator.locks ? await navigator.locks.request("mouneh.auth.refresh", run) : run()
}

async function refreshUnderLock(failedAuthorization: string): Promise<string | null> {
  await session?.syncFromStorage()
  const current = session?.getAccessToken()
  if (current && `Bearer ${current}` !== failedAuthorization) return current // another tab already refreshed

  const refreshToken = session?.getRefreshToken()
  if (!refreshToken) return null
  try {
    const { data } = await refreshClient.post<AuthResponse>("/auth/refresh", {
      refresh_token: refreshToken,
    })
    session?.onRefreshed(data)
    return data.access_token
  } catch (err) {
    const status = axios.isAxiosError(err) ? err.response?.status : undefined
    if (status === 401 || status === 403 || status === 422) session?.onExpired()
    return null
  }
}

type RetriableConfig = InternalAxiosRequestConfig & { _retried?: boolean }

apiClient.interceptors.response.use(undefined, async (error: unknown) => {
  if (!axios.isAxiosError(error) || !error.config) throw error
  const config = error.config as RetriableConfig
  const isLogout = config.url === "/auth/logout"
  const isPublicAuthCall = !isLogout && (config.url ?? "").startsWith("/auth/")

  if (error.response?.status === 401 && !config._retried && !isPublicAuthCall && session?.getRefreshToken()) {
    config._retried = true
    refreshing ??= refreshAccessToken(String(config.headers.Authorization ?? "")).finally(() => {
      refreshing = null
    })
    const newToken = await refreshing
    if (newToken) {
      config.headers.Authorization = `Bearer ${newToken}`
      if (isLogout) config.data = JSON.stringify({ refresh_token: session.getRefreshToken() })
      return apiClient(config)
    }
  }
  throw error
})

/** Sends a request and returns the response body, or throws ApiError. */
export async function apiRequest<T>(config: AxiosRequestConfig): Promise<T> {
  try {
    const response = await apiClient.request<T>(config)
    return response.data
  } catch (err) {
    throw toApiError(err)
  }
}
