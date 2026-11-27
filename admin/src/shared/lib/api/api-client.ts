/**
 * @service apiClient
 * @feature shared
 * @purpose Shared HTTP client: base URL, headers, credentials, timeout, error normalization,
 *          and the global 401 hook.
 * @rules - Contains no feature logic and no endpoint paths (those live in each feature's api/).
 *        - Auth transport (PROPOSED, see docs/api-contracts/auth.md): the Backend keeps the
 *          session in an httpOnly cookie, so requests are sent `withCredentials` and the UI
 *          stores no token. If the Backend chooses bearer tokens, adapt only this file.
 *        - Without VITE_API_BASE_URL every call fails with ApiError("not_configured");
 *          nothing is faked.
 *        - Response envelope is not agreed yet (§15 Q8): `apiRequest` returns the body as-is.
 * @uses axios, api-config, api-error
 * @used-by feature API services (features/<feature>/api/*.api.ts)
 */
import axios, { isCancel, type AxiosRequestConfig } from "axios"

import { apiConfig, isApiConfigured } from "@/shared/lib/api/api-config"
import { ApiError, toApiError } from "@/shared/lib/api/api-error"

export const apiClient = axios.create({
  baseURL: apiConfig.baseUrl || undefined,
  timeout: apiConfig.timeoutMs,
  withCredentials: true,
  headers: { Accept: "application/json" },
})

type UnauthorizedHandler = () => void
let onUnauthorized: UnauthorizedHandler | null = null

/** Registered by the AuthProvider: called when an authenticated request returns 401. */
export function setUnauthorizedHandler(handler: UnauthorizedHandler | null) {
  onUnauthorized = handler
}

export type ApiRequestOptions = AxiosRequestConfig & {
  /** Skip the global 401 handler (login / session check handle 401 themselves). */
  skipAuthRedirect?: boolean
}

export async function apiRequest<T>({ skipAuthRedirect, ...config }: ApiRequestOptions): Promise<T> {
  if (!isApiConfigured) {
    throw new ApiError("not_configured")
  }
  try {
    const response = await apiClient.request<T>(config)
    return response.data
  } catch (error) {
    if (isCancel(error)) throw error
    const apiError = toApiError(error)
    if (apiError.kind === "unauthorized" && !skipAuthRedirect) {
      onUnauthorized?.()
    }
    throw apiError
  }
}
