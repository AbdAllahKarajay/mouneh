/**
 * @module shared/api
 * @purpose Public entry of the shared API layer.
 */
export { apiClient, apiRequest, configureSession, refreshSessionToken } from "./api-client"
export type { PaginatedResponse, SessionAdapter } from "./api-client"
export { ApiError, toApiError } from "./api-error"
export { API_BASE_URL, API_MOCKING_ENABLED, API_ORIGIN, REALTIME_ENABLED } from "./env"
export { QUERY_POLICY, retryTransient } from "./query-config"
export { normalizeParams, queryKeys } from "./query-keys"
