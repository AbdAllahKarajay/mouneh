/**
 * @config ROUTES
 * @feature app
 * @purpose Central route paths for the admin dashboard.
 * @rules All dashboard routes live under the /admin prefix. Do not hardcode paths in components.
 *        Part A paths (grandmas, products, subscriptions, reports) are PROVISIONAL proposals owned
 *        by Part A. Boxes and categories / seasons (Part B) are sub-pages under products.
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

  // Part A (provisional)
  grandmas: "/admin/grandmas",
  products: "/admin/products",
  productNew: "/admin/products/new",
  productDetails: "/admin/products/:productId",
  productEdit: "/admin/products/:productId/edit",
  // Part B sub-pages under «المنتجات» (sidebar children; static paths win over A's `:productId`)
  boxes: "/admin/products/boxes",
  taxonomy: "/admin/products/categories-seasons",
  subscriptions: "/admin/subscriptions",
  subscriptionPlans: "/admin/subscriptions/plans",
  subscriptionDeliveries: "/admin/subscriptions/deliveries",
  subscriptionCancellations: "/admin/subscriptions/cancellations",
  subscriptionDetails: "/admin/subscriptions/:subscriptionId",
  reports: "/admin/reports",

  // Super Admin (Part B, role only)
  admins: "/admin/admins",
  activityLog: "/admin/activity-log",
} as const

export function productDetailsPath(productId: string) {
  return ROUTES.productDetails.replace(":productId", encodeURIComponent(productId))
}

export function productEditPath(productId: string) {
  return ROUTES.productEdit.replace(":productId", encodeURIComponent(productId))
}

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

export function subscriptionDetailsPath(subscriptionId: string) {
  return ROUTES.subscriptionDetails.replace(":subscriptionId", encodeURIComponent(subscriptionId))
}
