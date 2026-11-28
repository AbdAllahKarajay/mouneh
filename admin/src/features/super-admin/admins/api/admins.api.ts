/**
 * @service adminsApi
 * @feature super-admin/admins
 * @purpose Admin accounts: list, details, create (with password + permissions), update,
 *          update permissions, activate/deactivate, delete.
 * @data Admin contracts (PROPOSED, docs/api-contracts/super-admin.md).
 * @rules - No UI logic. The Backend must enforce that an admin cannot raise their own
 *          permissions or grant permissions they do not hold.
 *        - TODO: Replace with real API integration — while VITE_PREVIEW_DATA is on (dev only),
 *          the preview source in src/preview/ is used instead (see src/preview/README.md).
 * @uses apiRequest, preview source
 * @used-by useAdmins, AdminFormDialog, EditPermissionsDialog, AdminsPage
 */
import type {
  Admin,
  AdminsQuery,
  AdminsResponse,
  CreateAdminRequest,
  SetAdminStatusRequest,
  UpdateAdminPermissionsRequest,
  UpdateAdminRequest,
} from "@/features/super-admin/admins/types/admin.types"
import { adminsPreviewApi } from "@/preview/sources/admins.preview"
import { PREVIEW_DATA_ENABLED } from "@/preview/preview-mode"
import { apiRequest } from "@/shared/lib/api/api-client"

const id = (value: string) => encodeURIComponent(value)

/** PROPOSED paths — change here only. */
export const ADMINS_ENDPOINTS = {
  list: "/admin/admins",
  admin: (adminId: string) => `/admin/admins/${id(adminId)}`,
  status: (adminId: string) => `/admin/admins/${id(adminId)}/status`,
  permissions: (adminId: string) => `/admin/admins/${id(adminId)}/permissions`,
} as const

const adminsHttpApi = {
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
  updatePermissions(adminId: string, body: UpdateAdminPermissionsRequest) {
    return apiRequest<Admin>({ method: "PUT", url: ADMINS_ENDPOINTS.permissions(adminId), data: body })
  },
  setStatus(adminId: string, body: SetAdminStatusRequest) {
    return apiRequest<Admin>({ method: "PATCH", url: ADMINS_ENDPOINTS.status(adminId), data: body })
  },
  remove(adminId: string) {
    return apiRequest<void>({ method: "DELETE", url: ADMINS_ENDPOINTS.admin(adminId) })
  },
}

export type AdminsApi = typeof adminsHttpApi

// TODO: Replace with real API integration (remove the preview branch).
export const adminsApi: AdminsApi = PREVIEW_DATA_ENABLED ? adminsPreviewApi : adminsHttpApi
