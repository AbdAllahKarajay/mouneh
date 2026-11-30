/**
 * @data PREVIEW_ADMINS, PREVIEW_PERMISSION_CATALOGUE
 * @feature preview (TEMPORARY)
 * @purpose Super Admin + 3 admins in the raw Swagger `AdminUser` shape, and the 26-permission
 *          catalogue with ids (GET /super-admin/permissions).
 * @rules TODO: Replace with real API integration (delete with src/preview/).
 *        The Super Admin's id matches the dev preview session ("dev-preview").
 * @used-by admins.preview.ts, activity-log.preview.ts
 */
import { PERMISSION_GROUPS, PERMISSIONS as P } from "@/app/config/permissions-config"
import type { ApiSchema } from "@/shared/types/api"

type RawAdmin = ApiSchema<"AdminUser">
type RawPermission = ApiSchema<"Permission">

export const PREVIEW_PERMISSION_CATALOGUE: RawPermission[] = PERMISSION_GROUPS.flatMap((group) => group.permissions).map((key, index) => ({
  id: String(index + 1),
  key,
}))

const byKey = (keys: readonly string[]): RawPermission[] =>
  PREVIEW_PERMISSION_CATALOGUE.filter((permission) => keys.includes(permission.key))

function admin(
  id: string,
  first_name: string,
  last_name: string,
  phone: string,
  role: RawAdmin["role"],
  status: RawAdmin["status"],
  keys: readonly string[],
  created_at: string
): RawAdmin {
  return { id, role, first_name, last_name, phone, status, permissions: byKey(keys), created_at, updated_at: created_at }
}

export const PREVIEW_ADMINS: RawAdmin[] = [
  admin("dev-preview", "معاينة", "مدير النظام", "+962790000001", "super_admin", "active", [], "2026-10-01T09:00:00+03:00"),
  admin(
    "2",
    "هبة",
    "خليل",
    "+962790000002",
    "admin",
    "active",
    [P.dashboardViewStats, P.dashboardViewAttentionOrders, P.ordersView, P.ordersAcceptReject, P.ordersUpdateStatus],
    "2026-10-12T11:20:00+03:00"
  ),
  admin(
    "3",
    "عمر",
    "نصّار",
    "+962790000003",
    "admin",
    "active",
    [P.ordersView, P.ordersUpdateStatus, P.ordersManagePaymentShipping, P.customersView, P.customersViewAddresses],
    "2026-10-20T14:05:00+03:00"
  ),
  admin("4", "ريم", "داود", "+962790000004", "admin", "disabled", [P.ordersView], "2026-11-02T08:45:00+03:00"),
]
