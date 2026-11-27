/**
 * @types admin
 * @feature super-admin/admins
 * @purpose Admin account management contracts (Super Admin).
 * @rules Final Admin fields come from the Backend (§12.1, §15 Q5). Only `id`, `name`, role
 *        reference and account status (concept.md §10.4: Active / Disabled) are assumed;
 *        email is optional until confirmed. Passwords are never returned by the API.
 * @spec concept.md §12 · docs/api-contracts/super-admin.md
 * @used-by admins API service and pages (ADM-31)
 */
import type { ID, ISODateTime } from "@/shared/types/common"
import type { PaginatedResponse, PaginationParams } from "@/shared/types/pagination"
import type { AdminRoleType } from "@/shared/types/auth"

export type AdminAccountStatus = "active" | "disabled"

export type Admin = {
  id: ID
  name: string
  /** PENDING (§15 Q5) */
  email?: string
  /** Super Admin vs regular Admin. */
  role_type: AdminRoleType
  /** Assigned role for regular admins (null for Super Admin). */
  role_id: ID | null
  role_name?: string | null
  status: AdminAccountStatus
  /** PROVISIONAL */
  created_at: ISODateTime
}

export type AdminsQuery = PaginationParams & {
  search?: string
  status?: AdminAccountStatus
  role_id?: ID
}

export type AdminsResponse = PaginatedResponse<Admin>

/** PENDING (§15 Q5): identifier and initial password flow (invite vs set password). */
export type CreateAdminRequest = {
  name: string
  email: string
  role_id: ID
}

export type UpdateAdminRequest = {
  name?: string
  email?: string
}

export type AssignRoleRequest = {
  role_id: ID
}

export type SetAdminStatusRequest = {
  status: AdminAccountStatus
}
