/**
 * @config ROUTES
 * @feature app
 * @purpose Central route paths for the admin dashboard.
 * @rules All dashboard routes live under the /admin prefix. Do not hardcode paths in components.
 * @used-by router.tsx, sidebar-config.ts
 */
export const ROUTES = {
  root: "/admin",
  login: "/admin/login",
} as const
