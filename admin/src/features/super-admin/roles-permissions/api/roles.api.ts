/**
 * @service rolesApi
 * @feature super-admin/roles-permissions
 * @purpose Roles (list, details, create, update) and the Backend permissions catalog.
 * @data Role / Permission contracts (PROPOSED, docs/api-contracts/super-admin.md).
 * @rules Permission keys are owned by the Backend (§15 Q7); the UI never invents them.
 * @uses apiRequest
 * @used-by useRoles, usePermissionsCatalog, RoleFormDialog
 */
import type {
  PermissionsCatalogResponse,
  Role,
  RoleInput,
  RolesResponse,
} from "@/features/super-admin/roles-permissions/types/role.types"
import { apiRequest } from "@/shared/lib/api/api-client"

const id = (value: string) => encodeURIComponent(value)

/** PROPOSED paths — change here only. */
export const ROLES_ENDPOINTS = {
  roles: "/admin/roles",
  role: (roleId: string) => `/admin/roles/${id(roleId)}`,
  permissions: "/admin/permissions",
} as const

export const rolesApi = {
  list(signal?: AbortSignal) {
    return apiRequest<RolesResponse>({ method: "GET", url: ROLES_ENDPOINTS.roles, signal })
  },
  details(roleId: string, signal?: AbortSignal) {
    return apiRequest<Role>({ method: "GET", url: ROLES_ENDPOINTS.role(roleId), signal })
  },
  create(input: RoleInput) {
    return apiRequest<Role>({ method: "POST", url: ROLES_ENDPOINTS.roles, data: input })
  },
  update(roleId: string, input: RoleInput) {
    return apiRequest<Role>({ method: "PUT", url: ROLES_ENDPOINTS.role(roleId), data: input })
  },
  permissionsCatalog(signal?: AbortSignal) {
    return apiRequest<PermissionsCatalogResponse>({ method: "GET", url: ROLES_ENDPOINTS.permissions, signal })
  },
}
