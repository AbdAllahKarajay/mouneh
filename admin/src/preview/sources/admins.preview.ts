/**
 * @source adminsPreviewTransport
 * @feature preview (TEMPORARY)
 * @purpose In-memory admins (raw Swagger shapes) so the admin-management workflow can be tried
 *          without a Backend: list (status filter + paging), create, edit / disable, permissions,
 *          and the permission catalogue.
 * @rules - TODO: Replace with real API integration (delete with src/preview/).
 *        - Changes live in memory and reset on page reload. Passwords are never stored.
 *        - Mirrors the Swagger rules it can: duplicate phone → 409; permissions only for `admin`.
 * @used-by features/admins/api/admins.api.ts (only when PREVIEW_DATA_ENABLED)
 */
import type { AdminsTransport } from "@/features/admins/api/admins.api"
import type { RawAdmin } from "@/features/admins/types/admin.types"
import { PREVIEW_ADMINS, PREVIEW_PERMISSION_CATALOGUE } from "@/preview/data/admins.data"
import { paginate, previewDelay } from "@/preview/preview-helpers"
import { ApiError } from "@/shared/lib/api/api-error"

// Lazy in-memory store (no module-level side effects, so production builds drop this file).
let store: RawAdmin[] | null = null
let nextId = 5
const getAdmins = () => (store ??= structuredClone(PREVIEW_ADMINS))

function find(adminId: string): RawAdmin {
  const admin = getAdmins().find((candidate) => candidate.id === adminId)
  if (!admin) throw new ApiError("not_found")
  return admin
}

function ensureUniquePhone(phone: string | undefined, exceptId?: string) {
  if (phone && getAdmins().some((a) => a.phone === phone && a.id !== exceptId)) {
    throw new ApiError("conflict", { message: "رقم الهاتف مستخدم لحساب آخر." })
  }
}

function save(updated: RawAdmin) {
  store = getAdmins().map((a) => (a.id === updated.id ? updated : a))
  return previewDelay(updated)
}

const permissionsFor = (ids: readonly string[] = []) => PREVIEW_PERMISSION_CATALOGUE.filter((p) => ids.includes(p.id))

export const adminsPreviewTransport: AdminsTransport = {
  list: (query, signal) =>
    previewDelay(
      paginate(getAdmins().filter((a) => !query.status || a.status === query.status), query.page, query.limit),
      signal
    ),
  async create(body) {
    ensureUniquePhone(body.phone)
    const now = new Date().toISOString()
    const admin: RawAdmin = {
      id: String(nextId++),
      role: "admin",
      first_name: body.first_name,
      last_name: body.last_name,
      phone: body.phone,
      status: "active",
      permissions: permissionsFor(body.permission_ids),
      created_at: now,
      updated_at: now,
    }
    store = [...getAdmins(), admin]
    return previewDelay(admin)
  },
  async update(adminId, body) {
    ensureUniquePhone(body.phone, adminId)
    const { password: _password, ...changes } = body
    void _password
    return save({ ...find(adminId), ...changes, updated_at: new Date().toISOString() })
  },
  async replacePermissions(adminId, body) {
    const admin = find(adminId)
    if (admin.role !== "admin") throw new ApiError("conflict", { message: "لا تُعدَّل صلاحيات مدير النظام." })
    return save({ ...admin, permissions: permissionsFor(body.permission_ids) })
  },
  catalogue: (signal) => previewDelay(PREVIEW_PERMISSION_CATALOGUE, signal),
}
