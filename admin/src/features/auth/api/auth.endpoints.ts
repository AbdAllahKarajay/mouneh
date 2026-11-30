/**
 * @config AUTH_ENDPOINTS
 * @feature auth
 * @purpose Admin auth endpoint paths (relative to VITE_API_BASE_URL).
 * @rules Swagger v3.1.0: POST /auth/login, GET /me (profile + permission keys). The session is
 *        restored through the refresh token; refresh/logout are handled by the shared api-client (POST /auth/refresh, POST /auth/logout).
 * @used-by auth.api.ts
 */
export const AUTH_ENDPOINTS = {
  login: "/auth/login",
  me: "/me",
} as const
