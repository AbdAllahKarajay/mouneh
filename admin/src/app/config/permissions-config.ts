/**
 * @config PERMISSIONS, PERMISSION_GROUPS
 * @feature app
 * @purpose Single source of the 26 dashboard permission keys and their 7 display sections.
 *          Used by the sidebar, route guards, page actions and the admin permission picker.
 * @rules - Keys are the official Swagger `Permission.key` enum (= concept.md §12). Never use a
 *          key string in components; use these constants.
 *        - Identifiers only. Arabic labels live in permissions-labels.ts.
 *        - Sections are a display grouping only. Super Admin always has full access, and admin
 *          management / activity log are role-only (`super_admin`), with no permission key.
 * @used-by sidebar-config.ts, permission-catalog.ts, feature actions, preview data
 * @spec concept.md §12 · swagger components.schemas.Permission
 */
import type { ApiSchema } from "@/shared/types/api"

export const PERMISSIONS = {
  // 1. Home
  dashboardViewStats: "dashboard.view_stats",
  dashboardViewAttentionOrders: "dashboard.view_attention_orders",
  dashboardViewUpcomingDeliveries: "dashboard.view_upcoming_deliveries",
  // 2. Orders
  ordersView: "orders.view",
  ordersAcceptReject: "orders.accept_reject",
  ordersUpdateStatus: "orders.update_status",
  ordersCancel: "orders.cancel",
  ordersManagePaymentShipping: "orders.manage_payment_shipping",
  // 3. Products
  productsView: "products.view",
  productsCreateEdit: "products.create_edit",
  productsManagePriceStock: "products.manage_price_stock",
  productsManageAvailabilityPublish: "products.manage_availability_publish",
  // 4. Grandmas
  grandmasView: "grandmas.view",
  grandmasCreateEdit: "grandmas.create_edit",
  grandmasChangeStatus: "grandmas.change_status",
  grandmasSetOfMonth: "grandmas.set_of_month",
  // 5. Subscriptions
  subscriptionsView: "subscriptions.view",
  subscriptionsManagePlans: "subscriptions.manage_plans",
  subscriptionsViewDeliveries: "subscriptions.view_deliveries",
  subscriptionsUpdateDeliveryStatus: "subscriptions.update_delivery_status",
  // 6. Customers
  customersView: "customers.view",
  customersViewAddresses: "customers.view_addresses",
  customersViewOrdersSubscriptions: "customers.view_orders_subscriptions",
  // 7. Reports
  reportsOrdersSales: "reports.orders_sales",
  reportsSubscriptions: "reports.subscriptions",
  reportsGrandmaDues: "reports.grandma_dues",
} as const satisfies Record<string, ApiSchema<"Permission">["key"]>

export type PermissionKey = (typeof PERMISSIONS)[keyof typeof PERMISSIONS]

export type PermissionGroupId =
  | "dashboard"
  | "orders"
  | "products"
  | "grandmas"
  | "subscriptions"
  | "customers"
  | "reports"

const P = PERMISSIONS

/**
 * The 7 sections of concept §12 (order = display order). The first key of each section is its
 * view permission: granting any other key of the section also grants it (concept §12 rule).
 */
export const PERMISSION_GROUPS: readonly { id: PermissionGroupId; permissions: readonly PermissionKey[] }[] = [
  { id: "dashboard", permissions: [P.dashboardViewStats, P.dashboardViewAttentionOrders, P.dashboardViewUpcomingDeliveries] },
  {
    id: "orders",
    permissions: [P.ordersView, P.ordersAcceptReject, P.ordersUpdateStatus, P.ordersCancel, P.ordersManagePaymentShipping],
  },
  {
    id: "products",
    permissions: [P.productsView, P.productsCreateEdit, P.productsManagePriceStock, P.productsManageAvailabilityPublish],
  },
  { id: "grandmas", permissions: [P.grandmasView, P.grandmasCreateEdit, P.grandmasChangeStatus, P.grandmasSetOfMonth] },
  {
    id: "subscriptions",
    permissions: [P.subscriptionsView, P.subscriptionsManagePlans, P.subscriptionsViewDeliveries, P.subscriptionsUpdateDeliveryStatus],
  },
  { id: "customers", permissions: [P.customersView, P.customersViewAddresses, P.customersViewOrdersSubscriptions] },
  { id: "reports", permissions: [P.reportsOrdersSales, P.reportsSubscriptions, P.reportsGrandmaDues] },
]

/** The view keys implied by edit keys (concept §12: edit requires view in its section). */
export const IMPLIED_VIEW_PERMISSION: Partial<Record<PermissionKey, PermissionKey>> = {
  [P.ordersAcceptReject]: P.ordersView,
  [P.ordersUpdateStatus]: P.ordersView,
  [P.ordersCancel]: P.ordersView,
  [P.ordersManagePaymentShipping]: P.ordersView,
  [P.productsCreateEdit]: P.productsView,
  [P.productsManagePriceStock]: P.productsView,
  [P.productsManageAvailabilityPublish]: P.productsView,
  [P.grandmasCreateEdit]: P.grandmasView,
  [P.grandmasChangeStatus]: P.grandmasView,
  [P.grandmasSetOfMonth]: P.grandmasView,
  [P.subscriptionsManagePlans]: P.subscriptionsView,
  [P.subscriptionsUpdateDeliveryStatus]: P.subscriptionsViewDeliveries,
  [P.customersViewAddresses]: P.customersView,
  [P.customersViewOrdersSubscriptions]: P.customersView,
}
