/**
 * @types admin
 * @feature super-admin/admins
 * @purpose Admin account management contracts with CUSTOM per-admin permissions.
 * @rules - Decision (Farah, 2026-11-28): each admin gets an individual combination of
 *          permissions chosen by the Super Admin; no fixed role is required.
 *        - Permission keys are the provisional catalog in app/config/permissions-config.ts.
 *        - Passwords are sent only on creation and are never returned or displayed.
 *        - PROPOSED (docs/api-contracts/super-admin.md, §15 Q5).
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
  email: string
  /** Super Admin (full access) vs regular Admin (custom permissions). */
  role_type: AdminRoleType
  /** Custom permission keys (ignored for Super Admin, who has full access). */
  permissions: string[]
  status: AdminAccountStatus
  /** PROVISIONAL */
  created_at: ISODateTime
}

export type AdminsQuery = PaginationParams & {
  search?: string
  status?: AdminAccountStatus
}

export type AdminsResponse = PaginatedResponse<Admin>

/** PROPOSED (§15 Q5): password set by the Super Admin at creation. */
export type CreateAdminRequest = {
  name: string
  email: string
  password: string
  permissions: string[]
}

export type UpdateAdminRequest = {
  name: string
  email: string
}

export type UpdateAdminPermissionsRequest = {
  permissions: string[]
}

export type SetAdminStatusRequest = {
  status: AdminAccountStatus
}
