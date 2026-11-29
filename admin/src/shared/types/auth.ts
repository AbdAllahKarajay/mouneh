/**
 * @types auth
 * @feature shared
 * @purpose Admin session shape shared by the AuthProvider, useAuth and Part A (Contract C2).
 * @rules - Built from the Swagger `User` (AuthResponse.user) by features/auth/api/auth.api.ts.
 *        - Only `admin` and `super_admin` may use the dashboard (Swagger UserRole minus customer).
 *        - `permissions`: the 26 function keys. The Backend does not return the signed-in admin's
 *          permissions yet (IMPLEMENTATION_PLAN §12 Q17), so an `admin` session has none until it
 *          does; `super_admin` has full access regardless.
 * @used-by AuthProvider, useAuth, auth.api.ts, NavUser
 */
export type AdminRoleType = "admin" | "super_admin"

export type AuthUser = {
  id: string
  name: string
  phone: string
}

export type AuthSession = {
  user: AuthUser
  role: AdminRoleType
  permissions: string[]
}

export type AuthStatus = "loading" | "authenticated" | "anonymous"
