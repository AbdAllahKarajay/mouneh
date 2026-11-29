/**
 * @config ROUTES
 * @feature app
 * @purpose Central route paths for the admin dashboard.
 * @rules All dashboard routes live under the /admin prefix. Do not hardcode paths in components.
 *        Part A paths (grandmas, products, subscriptions, reports) are PROVISIONAL proposals owned
 *        by Part A. Taxonomy and boxes have no sidebar item (IMPLEMENTATION_PLAN §12 Q12).
 * @used-by router.tsx, sidebar-config.ts, guards, features (links)
 */
export const ROUTES = {
  root: "/admin",
  login: "/admin/login",

  // Part B
  orders: "/admin/orders",
  orderDetails: "/admin/orders/:orderId",
  customers: "/admin/customers",
  customerDetails: "/admin/customers/:customerId",
  /** Categories & seasons sub-screen: no sidebar item (concept §13; placement §12 Q12). */
  taxonomy: "/admin/taxonomy",
  /** Boxes + voice messages: no sidebar item (concept §13; placement §12 Q12). */
  boxes: "/admin/boxes",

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

/** `/admin/customers/:customerId` with a real id. */
export function customerDetailsPath(customerId: string) {
  return ROUTES.customerDetails.replace(":customerId", encodeURIComponent(customerId))
}

/** Contract C5: orders table filtered by customer. */
export function customerOrdersPath(customerId: string) {
  return `${ROUTES.orders}?customer=${encodeURIComponent(customerId)}`
}

/** Contract C5: Part A subscriptions list filtered by customer (Part A reads `?customer=`). */
export function customerSubscriptionsPath(customerId: string) {
  return `${ROUTES.subscriptions}?customer=${encodeURIComponent(customerId)}`
}
