/**
 * @config ROUTES
 * @feature app
 * @purpose Central route paths for the admin dashboard.
 * @rules All dashboard routes live under the /admin prefix. Do not hardcode paths in components.
 *        Part A paths (grandmas, products, categories, subscriptions, boxes, customers, reports)
 *        are PROVISIONAL proposals owned by Part A until both teams agree on them.
 * @used-by router.tsx, sidebar-config.ts, guards
 */
export const ROUTES = {
  root: "/admin",
  login: "/admin/login",

  // Part B — orders domain (filtered views share the Orders feature, plan §9)
  orders: "/admin/orders",
  orderDetails: "/admin/orders/:orderId",
  ordersScheduled: "/admin/orders/scheduled",
  ordersShipping: "/admin/orders/shipping",
  ordersGifts: "/admin/orders/gifts",
  events: "/admin/events",

  // Part B — delivery & shipping (plan §10, ADM-12 tabs)
  deliveryShipping: "/admin/delivery-shipping",
  deliveryLocal: "/admin/delivery-shipping/local",
  deliveryInternational: "/admin/delivery-shipping/international",

  // Part A (provisional)
  grandmas: "/admin/grandmas",
  products: "/admin/products",
  categories: "/admin/categories",
  subscriptions: "/admin/subscriptions",
  boxes: "/admin/boxes",
  customers: "/admin/customers",
  reports: "/admin/reports",

  // Super Admin (Part B)
  admins: "/admin/admins",
  roles: "/admin/roles",
  systemSettings: "/admin/settings/system",
  paymentSettings: "/admin/settings/payment",
  commission: "/admin/commission",
  activityLog: "/admin/activity-log",
} as const

/** `/admin/orders/:orderId` with a real id. */
export function orderDetailsPath(orderId: string) {
  return ROUTES.orderDetails.replace(":orderId", encodeURIComponent(orderId))
}

/** Contract 5 (Part A → B): orders table filtered by customer. */
export function customerOrdersPath(customerId: string) {
  return `${ROUTES.orders}?customer=${encodeURIComponent(customerId)}`
}
