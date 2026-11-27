/**
 * @service authApi
 * @feature auth
 * @purpose Admin authentication requests: login, current session, logout.
 * @data Uses the PROPOSED auth contract (docs/api-contracts/auth.md) and AuthSession types.
 * @rules No UI logic. Login and session checks handle 401 themselves (skipAuthRedirect).
 *        No token is stored by the UI (cookie session, see api-client.ts).
 * @uses apiRequest, AUTH_ENDPOINTS
 * @used-by AuthProvider
 */
import { AUTH_ENDPOINTS } from "@/features/auth/api/auth.endpoints"
import { apiRequest } from "@/shared/lib/api/api-client"
import type { LoginCredentials } from "@/shared/lib/auth/auth-context"
import type { AuthSession } from "@/shared/types/auth"

export const authApi = {
  login(credentials: LoginCredentials) {
    return apiRequest<AuthSession>({
      method: "POST",
      url: AUTH_ENDPOINTS.login,
      data: credentials,
      skipAuthRedirect: true,
    })
  },

  getSession() {
    return apiRequest<AuthSession>({
      method: "GET",
      url: AUTH_ENDPOINTS.session,
      skipAuthRedirect: true,
    })
  },

  logout() {
    return apiRequest<void>({
      method: "POST",
      url: AUTH_ENDPOINTS.logout,
      skipAuthRedirect: true,
    })
  },
}
