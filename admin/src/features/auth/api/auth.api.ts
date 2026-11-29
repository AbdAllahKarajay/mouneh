/**
 * @service authApi
 * @feature auth
 * @purpose Admin authentication: login, session restore on load, logout.
 * @data Swagger AuthResponse / User, mapped to AuthSession for the UI.
 * @rules - No UI logic. Tokens are handed to the api-client (startSession) and never kept here.
 *        - The dashboard accepts only `admin` and `super_admin`; a customer account is signed out
 *          and rejected with a clear message.
 *        - Permissions: not returned by the Backend yet (§12 Q17) → empty for `admin`.
 * @uses apiRequest, startSession, refreshSession, endSession, AUTH_ENDPOINTS
 * @used-by AuthProvider
 */
import { AUTH_ENDPOINTS } from "@/features/auth/api/auth.endpoints"
import { authLabels } from "@/features/auth/labels"
import {
  apiRequest,
  endSession,
  hasStoredSession,
  refreshSession,
  startSession,
  type AuthTokens,
} from "@/shared/lib/api/api-client"
import { ApiError } from "@/shared/lib/api/api-error"
import type { LoginCredentials } from "@/shared/lib/auth/auth-context"
import type { ApiSchema } from "@/shared/types/api"
import type { AuthSession } from "@/shared/types/auth"

type User = ApiSchema<"User">

async function toAdminSession(user: User): Promise<AuthSession> {
  if (user.role !== "admin" && user.role !== "super_admin") {
    await endSession()
    throw new ApiError("forbidden", { message: authLabels.notAdminAccount })
  }
  return {
    user: { id: user.id, name: `${user.first_name} ${user.last_name}`.trim(), phone: user.phone },
    role: user.role,
    // TODO(§12 Q17): fill from the Backend once it returns the admin's permission keys.
    permissions: [],
  }
}

export const authApi = {
  async login(credentials: LoginCredentials): Promise<AuthSession> {
    const auth = await apiRequest<AuthTokens>({
      method: "POST",
      url: AUTH_ENDPOINTS.login,
      data: credentials,
      skipAuthRedirect: true,
    })
    startSession(auth)
    return toAdminSession(auth.user)
  },

  /** Restores the session from the stored refresh token; null when there is none. */
  async restore(): Promise<AuthSession | null> {
    if (!hasStoredSession()) return null
    const auth = await refreshSession()
    return toAdminSession(auth.user)
  },

  logout() {
    return endSession()
  },
}
