/**
 * @module shared/api
 * @purpose Public entry of the shared API layer.
 */
export { apiClient, apiRequest, configureSession } from "./api-client"
export type { PaginatedResponse, SessionAdapter } from "./api-client"
export { ApiError, toApiError } from "./api-error"
export { API_BASE_URL, API_MOCKING_ENABLED } from "./env"
