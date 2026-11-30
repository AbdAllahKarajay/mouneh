/**
 * @config sidebarItems
 * @feature app
 * @purpose Central navigation for Admin and Super Admin (one dashboard, one config).
 * @rules - Visibility is filtered by permissions (filterSidebarItems); hiding is not protection,
 *          routes are guarded separately (RequirePermission).
 *        - `owner: "A"` items link to Part A pages. Part A owns those routes, pages and logic.
 *        - `visibility: "super_admin"` items are shown only to Super Admin.
 *        - Items without `requiredPermission` are available to any signed-in admin.
 *        - `children` are sub-pages shown under their section (concept §13: boxes and categories /
 *          seasons are not sections of their own; they live under «المنتجات»). Each child has its
 *          own route, owner and requirement; the parent shows when it or any child is allowed.
 * @used-by AppSidebar, SiteHeader (title fallback)
 * @spec concept.md §13
 */
import type { LucideIcon } from "lucide-react"
import {
  ChartColumnIcon,
  ContactRoundIcon,
  GiftIcon,
  HistoryIcon,
  LayoutDashboardIcon,
  PackageIcon,
  RepeatIcon,
  ShoppingBagIcon,
  TagsIcon,
  UserCogIcon,
  UsersRoundIcon,
} from "lucide-react"

import { PERMISSIONS as P, type PermissionKey } from "@/app/config/permissions-config"
import { appLabels } from "@/app/labels"
import { ROUTES } from "@/app/router/paths"

export type SidebarGroupId = "main" | "system"

export type SidebarVisibility = "all" | "super_admin"

export type SidebarItem = {
  label: string
  route: string
  icon: LucideIcon
  group: SidebarGroupId
  owner: "A" | "B"
  visibility: SidebarVisibility
  /** One key or "any of" these keys. */
  requiredPermission?: PermissionKey | readonly PermissionKey[]
  /** Match the route exactly (used for index routes such as the home page). */
  end?: boolean
  /** Sub-pages listed under this item. */
  children?: SidebarItem[]
}

/** Finds the sidebar item registered for a route (throws if missing, to catch config drift). */
export function getSidebarItem(route: string): SidebarItem {
  const item = sidebarItems.flatMap((candidate) => [candidate, ...(candidate.children ?? [])]).find((candidate) => candidate.route === route)
  if (!item) throw new Error(`No sidebar item for route ${route}`)
  return item
}

export const sidebarGroups: { id: SidebarGroupId; label: string }[] = [
  { id: "main", label: appLabels.navGroups.main },
  { id: "system", label: appLabels.navGroups.system },
]

const { nav } = appLabels

export const sidebarItems: SidebarItem[] = [
  // Admin navigation (concept.md §13): a section shows when the admin holds any key in it.
  { label: nav.home, route: ROUTES.root, icon: LayoutDashboardIcon, group: "main", owner: "B", visibility: "all", requiredPermission: [P.dashboardViewStats, P.dashboardViewAttentionOrders, P.dashboardViewUpcomingDeliveries], end: true },
  { label: nav.orders, route: ROUTES.orders, icon: ShoppingBagIcon, group: "main", owner: "B", visibility: "all", requiredPermission: P.ordersView },
  {
    label: nav.products,
    route: ROUTES.products,
    icon: PackageIcon,
    group: "main",
    owner: "A",
    visibility: "all",
    requiredPermission: P.productsView,
    children: [
      { label: nav.boxes, route: ROUTES.boxes, icon: GiftIcon, group: "main", owner: "B", visibility: "all", requiredPermission: [P.productsView, P.productsCreateEdit] },
      { label: nav.taxonomy, route: ROUTES.taxonomy, icon: TagsIcon, group: "main", owner: "B", visibility: "all", requiredPermission: [P.productsView, P.productsCreateEdit] },
    ],
  },
  { label: nav.grandmas, route: ROUTES.grandmas, icon: UsersRoundIcon, group: "main", owner: "A", visibility: "all", requiredPermission: P.grandmasView },
  { label: nav.subscriptions, route: ROUTES.subscriptions, icon: RepeatIcon, group: "main", owner: "A", visibility: "all", requiredPermission: [P.subscriptionsView, P.subscriptionsViewDeliveries] },
  { label: nav.customers, route: ROUTES.customers, icon: ContactRoundIcon, group: "main", owner: "B", visibility: "all", requiredPermission: P.customersView },
  { label: nav.reports, route: ROUTES.reports, icon: ChartColumnIcon, group: "main", owner: "A", visibility: "all", requiredPermission: [P.reportsOrdersSales, P.reportsSubscriptions, P.reportsGrandmaDues] },

  // Super Admin only (concept §13, Swagger x-required-role: super_admin)
  { label: nav.admins, route: ROUTES.admins, icon: UserCogIcon, group: "system", owner: "B", visibility: "super_admin" },
  { label: nav.activityLog, route: ROUTES.activityLog, icon: HistoryIcon, group: "system", owner: "B", visibility: "super_admin" },
]
