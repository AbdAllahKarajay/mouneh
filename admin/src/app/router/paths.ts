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

  // Part B
  orders: "/admin/orders",
  events: "/admin/events",
  deliveryShipping: "/admin/delivery-shipping",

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
