/**
 * @config ROUTES
 * @feature app
 * @purpose Central route paths for the admin dashboard.
 * @rules All dashboard routes live under the /admin prefix. Do not hardcode paths in components.
 *        Part A paths (grandmas, products, subscriptions, reports) are PROVISIONAL proposals owned
 *        by Part A. Categories/seasons and boxes have no route yet (IMPLEMENTATION_PLAN §12 Q12).
 * @used-by router.tsx, sidebar-config.ts, guards, features (links)
 */
export const ROUTES = {
  root: "/admin",
  login: "/admin/login",

  // Part B
  orders: "/admin/orders",
  orderDetails: "/admin/orders/:orderId",
  customers: "/admin/customers",

  // Part A (provisional)
  grandmas: "/admin/grandmas",
  products: "/admin/products",
  subscriptions: "/admin/subscriptions",
  reports: "/admin/reports",

  // Super Admin (Part B, role only)
  admins: "/admin/admins",
  activityLog: "/admin/activity-log",
} as const

/** `/admin/orders/:orderId` with a real id. */
export function orderDetailsPath(orderId: string) {
  return ROUTES.orderDetails.replace(":orderId", encodeURIComponent(orderId))
}

/** Contract C5: orders table filtered by customer. */
export function customerOrdersPath(customerId: string) {
  return `${ROUTES.orders}?customer=${encodeURIComponent(customerId)}`
}
