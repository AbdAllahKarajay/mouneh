/**
 * @config PERMISSIONS
 * @feature app
 * @purpose Single source of permission keys used by the sidebar, route guards and actions.
 * @rules PROVISIONAL: these keys are placeholders named after dashboard sections
 *        (concept.md §12 examples). The official keys come from the Backend contract
 *        (IMPLEMENTATION_PLAN §15, Q7). When they arrive, change the values here only.
 * @used-by sidebar-config.ts, usePermission, RequirePermission
 * @spec concept.md §11, §12
 */
export const PERMISSIONS = {
  orders: "orders",
  events: "events",
  deliveryShipping: "delivery_shipping",
  /** Delivery & shipping settings tab (separate from viewing orders). */
  deliverySettings: "delivery_settings",

  grandmas: "grandmas",
  products: "products",
  categories: "categories",
  subscriptions: "subscriptions",
  boxes: "boxes",
  customers: "customers",
  reports: "reports",
} as const

export type PermissionKey = (typeof PERMISSIONS)[keyof typeof PERMISSIONS]
