/**
 * @types auth
 * @feature shared
 * @purpose Auth session shapes shared by the AuthProvider, useAuth and Part A (Contract 3).
 * @rules PROPOSED contract (docs/api-contracts/auth.md). Admin fields beyond `id` and `name`
 *        are not assumed (IMPLEMENTATION_PLAN §12.1, §15 Q5); optional ones are marked.
 *        Permission keys are strings until the official keys arrive (§15 Q7).
 * @used-by AuthProvider, useAuth, auth.api.ts, NavUser
 */
export type AdminRoleType = "admin" | "super_admin"

export type AuthUser = {
  id: string
  name: string
  /** Optional until the Admin contract confirms it. */
  email?: string
}

export type AuthSession = {
  user: AuthUser
  role: AdminRoleType
  permissions: string[]
}

export type AuthStatus = "loading" | "authenticated" | "anonymous"
