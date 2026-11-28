/**
 * @source adminsPreviewApi
 * @feature preview (TEMPORARY)
 * @purpose Let the Admin creation and custom-permissions workflow be tested visually without a
 *          Backend: list, details, create, edit, edit permissions, activate/deactivate, delete.
 * @rules - TODO: Replace with real API integration (delete with src/preview/).
 *        - In-memory only for this browser tab: changes reset on page reload. Nothing is sent
 *          anywhere and this is NOT a Backend.
 *        - Passwords are validated by the form but never stored, returned or shown.
 *        - Mirrors the agreed rules: duplicate email → 409; cannot delete / disable yourself.
 * @used-by features/super-admin/admins/api/admins.api.ts (only when PREVIEW_DATA_ENABLED)
 */
import type { AdminsApi } from "@/features/super-admin/admins/api/admins.api"
import type { Admin } from "@/features/super-admin/admins/types/admin.types"
import { PREVIEW_ADMINS } from "@/preview/data/admins.data"
import { matchesText, paginate, previewDelay } from "@/preview/preview-helpers"
import { ApiError } from "@/shared/lib/api/api-error"

// Lazy in-memory store (no module-level side effects, so production builds drop this file).
let store: Admin[] | null = null
let nextId = 5
const getAdmins = () => (store ??= structuredClone(PREVIEW_ADMINS))
const setAdmins = (next: Admin[]) => {
  store = next
}

function find(adminId: string): Admin {
  const admin = getAdmins().find((candidate) => candidate.id === adminId)
  if (!admin) throw new ApiError("not_found")
  return admin
}

function ensureUniqueEmail(email: string, exceptId?: string) {
  if (getAdmins().some((a) => a.email.toLowerCase() === email.toLowerCase() && a.id !== exceptId)) {
    throw new ApiError("conflict", { message: "البريد الإلكتروني مستخدم لمدير آخر." })
  }
}

function replace(updated: Admin) {
  setAdmins(getAdmins().map((a) => (a.id === updated.id ? updated : a)))
  return previewDelay(updated)
}

export const adminsPreviewApi: AdminsApi = {
  list(query, signal) {
    const rows = getAdmins().filter(
      (a) => matchesText([a.name, a.email], query.search) && (!query.status || a.status === query.status)
    )
    return previewDelay(paginate(rows, query.page, query.limit), signal)
  },
  async details(adminId, signal) {
    return previewDelay(find(adminId), signal)
  },
  async create(body) {
    ensureUniqueEmail(body.email)
    const admin: Admin = {
      id: `adm-${nextId++}`,
      name: body.name,
      email: body.email,
      role_type: "admin",
      permissions: [...body.permissions],
      status: "active",
      created_at: new Date().toISOString(),
    }
    setAdmins([...getAdmins(), admin])
    return previewDelay(admin)
  },
  async update(adminId, body) {
    ensureUniqueEmail(body.email, adminId)
    return replace({ ...find(adminId), name: body.name, email: body.email })
  },
  async updatePermissions(adminId, body) {
    return replace({ ...find(adminId), permissions: [...body.permissions] })
  },
  async setStatus(adminId, body) {
    return replace({ ...find(adminId), status: body.status })
  },
  async remove(adminId) {
    find(adminId)
    setAdmins(getAdmins().filter((a) => a.id !== adminId))
    return previewDelay(undefined)
  },
}
