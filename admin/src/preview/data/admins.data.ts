/**
 * @data PREVIEW_ADMINS
 * @feature preview (TEMPORARY)
 * @purpose Four admin accounts showing Super Admin vs custom permission combinations.
 * @rules TODO: Replace with real API integration (delete with src/preview/).
 *        No passwords are stored. The Super Admin id matches the Dev Preview session user
 *        ("dev-preview") so the "(أنت)" / self-protection rules can be seen.
 * @used-by admins.preview.ts
 */
import { PERMISSIONS as P } from "@/app/config/permissions-config"
import type { Admin } from "@/features/super-admin/admins/types/admin.types"

export const PREVIEW_ADMINS: Admin[] = [
  {
    id: "dev-preview",
    name: "معاينة — مدير النظام",
    email: "superadmin@mouneh.example",
    role_type: "super_admin",
    permissions: [],
    status: "active",
    created_at: "2026-10-01T09:00:00+03:00",
  },
  {
    id: "adm-2",
    name: "هبة خليل",
    email: "heba@mouneh.example",
    role_type: "admin",
    permissions: [
      P.dashboardView,
      P.ordersView,
      P.ordersViewDetails,
      P.ordersApprove,
      P.ordersReject,
      P.ordersUpdateStatus,
      P.eventsView,
    ],
    status: "active",
    created_at: "2026-10-12T11:20:00+03:00",
  },
  {
    id: "adm-3",
    name: "عمر نصّار",
    email: "omar@mouneh.example",
    role_type: "admin",
    permissions: [P.ordersView, P.ordersViewDetails, P.ordersUpdateStatus, P.deliveryView, P.deliveryManage, P.shippingView, P.shippingManage],
    status: "active",
    created_at: "2026-10-20T14:05:00+03:00",
  },
  {
    id: "adm-4",
    name: "ريم داود",
    email: "reem@mouneh.example",
    role_type: "admin",
    permissions: [P.ordersView],
    status: "disabled",
    created_at: "2026-11-02T08:45:00+03:00",
  },
]
