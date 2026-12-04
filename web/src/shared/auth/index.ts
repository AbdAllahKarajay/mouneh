/**
 * @module shared/auth
 * @purpose Public entry of the customer session (contract #2).
 */
export { useAuth } from "./useAuth"
export type { AuthStatus, UseAuthResult } from "./useAuth"
export { authApi } from "./auth-api"
export { sessionExpired, useAuthStore } from "./auth-store"
export { AUTH_PATHS, RETURN_TO_PARAM, readReturnTo, withReturnTo } from "./auth-redirect"
