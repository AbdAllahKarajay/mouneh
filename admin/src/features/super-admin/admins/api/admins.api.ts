/**
 * @service adminsApi
 * @feature super-admin/admins
 * @purpose Admin accounts: list, details, create, update, activate/deactivate, assign role,
 *          and the roles lookup needed by the forms.
 * @data Admin contracts (PROPOSED, docs/api-contracts/super-admin.md).
 * @rules No UI logic. The Backend enforces that an admin cannot raise their own permissions.
 *        Roles are read from the roles endpoint (path only; no import of the roles feature).
 * @uses apiRequest
 * @used-by useAdmins, AdminFormDialog, AssignRoleDialog, AdminsPage
 */
import type {
  Admin,
  AdminsQuery,
  AdminsResponse,
  AssignRoleRequest,
  CreateAdminRequest,
  SetAdminStatusRequest,
  UpdateAdminRequest,
} from "@/features/super-admin/admins/types/admin.types"
import { apiRequest } from "@/shared/lib/api/api-client"
import type { ID } from "@/shared/types/common"

const id = (value: string) => encodeURIComponent(value)

/** PROPOSED paths — change here only. */
export const ADMINS_ENDPOINTS = {
  list: "/admin/admins",
  admin: (adminId: string) => `/admin/admins/${id(adminId)}`,
  status: (adminId: string) => `/admin/admins/${id(adminId)}/status`,
  role: (adminId: string) => `/admin/admins/${id(adminId)}/role`,
  roles: "/admin/roles",
} as const

export type RoleOption = { id: ID; name: string }

export const adminsApi = {
  list(query: AdminsQuery, signal?: AbortSignal) {
    return apiRequest<AdminsResponse>({ method: "GET", url: ADMINS_ENDPOINTS.list, params: query, signal })
  },
  details(adminId: string, signal?: AbortSignal) {
    return apiRequest<Admin>({ method: "GET", url: ADMINS_ENDPOINTS.admin(adminId), signal })
  },
  create(body: CreateAdminRequest) {
    return apiRequest<Admin>({ method: "POST", url: ADMINS_ENDPOINTS.list, data: body })
  },
  update(adminId: string, body: UpdateAdminRequest) {
    return apiRequest<Admin>({ method: "PUT", url: ADMINS_ENDPOINTS.admin(adminId), data: body })
  },
  setStatus(adminId: string, body: SetAdminStatusRequest) {
    return apiRequest<Admin>({ method: "PATCH", url: ADMINS_ENDPOINTS.status(adminId), data: body })
  },
  assignRole(adminId: string, body: AssignRoleRequest) {
    return apiRequest<Admin>({ method: "PATCH", url: ADMINS_ENDPOINTS.role(adminId), data: body })
  },
  roleOptions(signal?: AbortSignal) {
    return apiRequest<RoleOption[]>({ method: "GET", url: ADMINS_ENDPOINTS.roles, signal })
  },
}
