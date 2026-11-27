/**
 * @types role
 * @feature super-admin/roles-permissions
 * @purpose Roles and permissions contracts (Super Admin).
 * @rules Permission keys are owned by the Backend (§15 Q7). The UI lists the permissions
 *        the Backend returns and never hardcodes the catalog; app/config/permissions-config.ts
 *        holds only the keys the UI itself checks. Role fields pending (§15 Q6).
 * @spec concept.md §12 · docs/api-contracts/super-admin.md
 * @used-by roles API service and pages (ADM-32)
 */
import type { ID } from "@/shared/types/common"

/** One grantable permission, as returned by the Backend catalog. */
export type Permission = {
  key: string
  /** Arabic display name from the Backend. */
  label: string
  /** Section / module the permission belongs to (for the permission matrix). */
  module: string
}

export type Role = {
  id: ID
  name: string
  /** PENDING (§15 Q6) */
  description?: string | null
  permissions: string[]
  /** PROVISIONAL: number of admins using the role (for safe deletion UI). */
  admins_count?: number
}

export type RoleInput = {
  name: string
  description?: string | null
  permissions: string[]
}

export type PermissionsCatalogResponse = Permission[]
export type RolesResponse = Role[]
