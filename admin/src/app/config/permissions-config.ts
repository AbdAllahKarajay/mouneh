/**
 * @config PERMISSIONS, PERMISSION_GROUPS
 * @feature app
 * @purpose Single source of permission identifiers and their grouping by dashboard section.
 *          Used by the sidebar, route guards, page actions and the admin permission picker.
 * @rules - PROVISIONAL identifiers (`section.action`). The official keys come from the Backend
 *          contract (IMPLEMENTATION_PLAN §15 Q7). When they arrive, change the VALUES here only;
 *          the rest of the app uses the PERMISSIONS constants.
 *        - Identifiers only. Arabic labels live in permissions-labels.ts.
 *        - Each admin has a custom combination of these permissions (no fixed roles required).
 *          Super Admin always has full access.
 *        - Part A sections have a `view` key so the shared sidebar / guards work; Part A owns
 *          and may extend its own keys.
 * @used-by sidebar-config.ts, permission-catalog.ts, feature actions, preview data
 * @spec concept.md §11, §12
 */
export const PERMISSIONS = {
  // Dashboard
  dashboardView: "dashboard.view",

  // Orders (Part B)
  ordersView: "orders.view",
  ordersViewDetails: "orders.view_details",
  ordersApprove: "orders.approve",
  ordersReject: "orders.reject",
  ordersUpdateStatus: "orders.update_status",
  ordersCancel: "orders.cancel",

  // Events view of orders (Part B)
  eventsView: "events.view",

  // Delivery & shipping (Part B, concept §11.9)
  deliveryView: "delivery.view",
  deliveryManage: "delivery.manage",
  shippingView: "shipping.view",
  shippingManage: "shipping.manage",

  // Admins (Part B, concept §12)
  adminsView: "admins.view",
  adminsCreate: "admins.create",
  adminsEdit: "admins.edit",
  adminsDelete: "admins.delete",
  adminsManagePermissions: "admins.manage_permissions",

  // Part A sections (view access only; Part A owns these sections)
  grandmasView: "grandmas.view",
  productsView: "products.view",
  categoriesView: "categories.view",
  subscriptionsView: "subscriptions.view",
  boxesView: "boxes.view",
  customersView: "customers.view",
  reportsView: "reports.view",
} as const

export type PermissionKey = (typeof PERMISSIONS)[keyof typeof PERMISSIONS]

export type PermissionGroupId =
  | "dashboard"
  | "orders"
  | "events"
  | "delivery_shipping"
  | "admins"
  | "part_a"

const P = PERMISSIONS

/** Grouping shown in the permission picker (order = display order). */
export const PERMISSION_GROUPS: readonly { id: PermissionGroupId; permissions: readonly PermissionKey[] }[] = [
  { id: "dashboard", permissions: [P.dashboardView] },
  {
    id: "orders",
    permissions: [
      P.ordersView,
      P.ordersViewDetails,
      P.ordersApprove,
      P.ordersReject,
      P.ordersUpdateStatus,
      P.ordersCancel,
    ],
  },
  { id: "events", permissions: [P.eventsView] },
  {
    id: "delivery_shipping",
    permissions: [P.deliveryView, P.deliveryManage, P.shippingView, P.shippingManage],
  },
  {
    id: "admins",
    permissions: [P.adminsView, P.adminsCreate, P.adminsEdit, P.adminsDelete, P.adminsManagePermissions],
  },
  {
    id: "part_a",
    permissions: [
      P.grandmasView,
      P.productsView,
      P.categoriesView,
      P.subscriptionsView,
      P.boxesView,
      P.customersView,
      P.reportsView,
    ],
  },
]

export const ALL_PERMISSION_KEYS: readonly PermissionKey[] = PERMISSION_GROUPS.flatMap((g) => g.permissions)
