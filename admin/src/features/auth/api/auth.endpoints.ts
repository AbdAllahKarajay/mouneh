/**
 * @config AUTH_ENDPOINTS
 * @feature auth
 * @purpose Admin auth endpoint paths (relative to VITE_API_BASE_URL).
 * @rules Swagger v3.0.0: POST /auth/login. The session is restored through the refresh token and
 *        refresh/logout are handled by the shared api-client (POST /auth/refresh, POST /auth/logout).
 * @used-by auth.api.ts
 */
export const AUTH_ENDPOINTS = {
  login: "/auth/login",
} as const
