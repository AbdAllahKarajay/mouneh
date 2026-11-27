/**
 * @config AUTH_ENDPOINTS
 * @feature auth
 * @purpose Admin auth endpoint paths (relative to VITE_API_BASE_URL).
 * @rules PROPOSED, not confirmed by the Backend (docs/api-contracts/auth.md).
 *        Change paths here only.
 * @used-by auth.api.ts
 */
export const AUTH_ENDPOINTS = {
  login: "/admin/auth/login",
  session: "/admin/auth/me",
  logout: "/admin/auth/logout",
} as const
