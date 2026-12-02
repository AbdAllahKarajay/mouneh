/**
 * @service authApi
 * @feature auth
 * @purpose Admin authentication: login, session restore on load, profile (permissions) reload,
 *          logout.
 * @data Swagger AuthResponse (tokens) + GET /me → MyProfile (User + permission keys for `admin`),
 *       mapped to AuthSession for the UI.
 * @rules - No UI logic. Tokens are handed to the api-client (startSession) and never kept here.
 *        - Permissions come only from GET /me (not from login / refresh). `super_admin` has every
 *          permission by role (ADR-026); its list is empty and never read as "no access".
 *        - The dashboard accepts only `admin` and `super_admin`; a customer account is signed out
 *          and rejected with a clear message.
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

type MyProfile = ApiSchema<"MyProfile">

async function loadSession({ allowRefresh = false } = {}): Promise<AuthSession> {
  const profile = await apiRequest<MyProfile>({ method: "GET", url: AUTH_ENDPOINTS.me, skipAuthRedirect: !allowRefresh })
  if (profile.role !== "admin" && profile.role !== "super_admin") {
    await endSession()
    throw new ApiError("forbidden", { message: authLabels.notAdminAccount })
  }
  return {
    user: { id: profile.id, name: `${profile.first_name} ${profile.last_name}`.trim(), phone: profile.phone },
    role: profile.role,
    permissions: profile.role === "admin" ? (profile.permissions ?? []) : [],
  }
}

let restoring: Promise<AuthSession> | null = null

export const authApi = {
  async login(credentials: LoginCredentials): Promise<AuthSession> {
    const auth = await apiRequest<AuthTokens>({
      method: "POST",
      url: AUTH_ENDPOINTS.login,
      data: credentials,
      skipAuthRedirect: true,
    })
    startSession(auth)
    return loadSession()
  },

  /** Restores the session from the stored refresh token (dashboard entry); null when there is none. */
  restore(): Promise<AuthSession | null> {
    if (!hasStoredSession()) return Promise.resolve(null)
    // Shared while running, so a double mount (StrictMode) sends one refresh and one GET /me.
    restoring ??= refreshSession()
      .then(() => loadSession())
      .finally(() => {
        restoring = null
      })
    return restoring
  },

  /** Re-reads the profile, e.g. after a 403, so permission changes apply without a new login. */
  reload: () => loadSession({ allowRefresh: true }),

  logout() {
    return endSession()
  },
}
