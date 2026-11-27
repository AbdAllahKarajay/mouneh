/**
 * @config apiConfig
 * @feature shared
 * @purpose Shared API client configuration read from the environment.
 * @rules The Backend URL comes only from VITE_API_BASE_URL (see .env.example).
 *        No feature hardcodes a base URL.
 * @used-by api-client.ts
 */
export const apiConfig = {
  baseUrl: (import.meta.env.VITE_API_BASE_URL ?? "").trim(),
  timeoutMs: 15_000,
} as const

export const isApiConfigured = apiConfig.baseUrl.length > 0
