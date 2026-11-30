/**
 * @types admin
 * @feature admins
 * @purpose Raw Swagger shapes (API layer only) and the admin model the UI works with.
 * @rules - Super Admin only (x-required-role: super_admin). Admins are never deleted; they are
 *          disabled (PATCH status).
 *        - Permissions are assigned by id (`permission_ids`); the UI works with the 26 keys and
 *          maps them through GET /super-admin/permissions.
 *        - Passwords are sent on create / reset only and never returned or displayed.
 * @spec concept.md §25 · swagger AdminUser, AdminCreateInput, AdminUpdateInput, PermissionAssignment
 * @used-by admins API service, hooks, pages and dialogs, admins preview source
 */
import type { ApiSchema } from "@/shared/types/api"
import type { ID, ISODateTime } from "@/shared/types/common"

// ── Raw (API layer only) ───────────────────────────────────────────────────
export type RawAdmin = ApiSchema<"AdminUser">
export type RawAdminPage = ApiSchema<"AdminUserPage">
export type RawPermission = ApiSchema<"Permission">
export type CreateAdminRequest = ApiSchema<"AdminCreateInput">
export type UpdateAdminRequest = ApiSchema<"AdminUpdateInput">
export type AssignPermissionsRequest = ApiSchema<"PermissionAssignment">

// ── Model ──────────────────────────────────────────────────────────────────
export type AdminAccountStatus = ApiSchema<"UserStatus">
export type AdminRole = "admin" | "super_admin"

export type Admin = {
  id: ID
  first_name: string
  last_name: string
  name: string
  phone: string
  role: AdminRole
  status: AdminAccountStatus
  /** Permission keys (empty for super_admin, who has every permission). */
  permissions: string[]
  created_at: ISODateTime
}

export type AdminsQuery = { page: number; limit: number; status?: AdminAccountStatus }

/** Form values (the dialog maps keys to ids before calling the API). */
export type AdminFormValues = {
  first_name: string
  last_name: string
  phone: string
  password: string
}
