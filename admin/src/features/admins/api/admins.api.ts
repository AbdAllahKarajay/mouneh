/**
 * @service adminsApi
 * @feature admins
 * @purpose Super Admin requests: list admins (status filter + paging), get, create, edit /
 *          disable / reactivate, replace permissions, and the permission catalogue.
 * @data Swagger /super-admin/admins*, /super-admin/permissions, mapped to the Admin model.
 * @rules - No UI logic. No delete (admins are disabled, never deleted).
 *        - Duplicate phone and other rule violations come back as 409 / 422 ApiError.
 * @uses apiRequest
 * @used-by useAdmins, usePermissionCatalog, AdminFormDialog, EditPermissionsDialog, AdminsPage,
 *          activity log (admin names)
 */
import type {
  Admin,
  AdminsQuery,
  AssignPermissionsRequest,
  CreateAdminRequest,
  RawAdmin,
  RawAdminPage,
  RawPermission,
  UpdateAdminRequest,
} from "@/features/admins/types/admin.types"
import { apiRequest } from "@/shared/lib/api/api-client"
import type { PaginatedResponse } from "@/shared/types/pagination"

const id = (value: string) => encodeURIComponent(value)

const ADMINS_ENDPOINTS = {
  list: "/super-admin/admins",
  admin: (adminId: string) => `/super-admin/admins/${id(adminId)}`,
  permissions: (adminId: string) => `/super-admin/admins/${id(adminId)}/permissions`,
  catalogue: "/super-admin/permissions",
} as const

const transport = {
  list: (query: AdminsQuery, signal?: AbortSignal) =>
    apiRequest<RawAdminPage>({ method: "GET", url: ADMINS_ENDPOINTS.list, params: query, signal }),
  create: (body: CreateAdminRequest) => apiRequest<RawAdmin>({ method: "POST", url: ADMINS_ENDPOINTS.list, data: body }),
  update: (adminId: string, body: UpdateAdminRequest) =>
    apiRequest<RawAdmin>({ method: "PATCH", url: ADMINS_ENDPOINTS.admin(adminId), data: body }),
  replacePermissions: (adminId: string, body: AssignPermissionsRequest) =>
    apiRequest<RawAdmin>({ method: "PUT", url: ADMINS_ENDPOINTS.permissions(adminId), data: body }),
  catalogue: (signal?: AbortSignal) =>
    apiRequest<RawPermission[]>({ method: "GET", url: ADMINS_ENDPOINTS.catalogue, signal }),
}

function toAdmin(raw: RawAdmin): Admin {
  return {
    id: raw.id,
    first_name: raw.first_name,
    last_name: raw.last_name,
    name: `${raw.first_name} ${raw.last_name}`.trim(),
    phone: raw.phone,
    role: raw.role === "super_admin" ? "super_admin" : "admin",
    status: raw.status,
    permissions: raw.permissions.map((permission) => permission.key),
    created_at: raw.created_at,
  }
}

export const adminsApi = {
  async list(query: AdminsQuery, signal?: AbortSignal): Promise<PaginatedResponse<Admin>> {
    const page = await transport.list(query, signal)
    return { data: page.data.map(toAdmin), meta: page.meta }
  },
  async create(body: CreateAdminRequest) {
    return toAdmin(await transport.create(body))
  },
  async update(adminId: string, body: UpdateAdminRequest) {
    return toAdmin(await transport.update(adminId, body))
  },
  async replacePermissions(adminId: string, permissionIds: string[]) {
    return toAdmin(await transport.replacePermissions(adminId, { permission_ids: permissionIds }))
  },
  /** key → id map of the 24 permissions (ids are what the Backend stores). */
  async permissionIds(signal?: AbortSignal): Promise<Map<string, string>> {
    const catalogue = await transport.catalogue(signal)
    return new Map(catalogue.map((permission) => [permission.key, permission.id]))
  },
}
