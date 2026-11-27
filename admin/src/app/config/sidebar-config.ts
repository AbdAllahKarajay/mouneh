/**
 * @config sidebarItems
 * @feature app
 * @purpose Central navigation for Admin and Super Admin (one dashboard, one config).
 * @rules - Visibility is filtered by permissions (filterSidebarItems); hiding is not protection,
 *          routes are guarded separately (RequirePermission).
 *        - `owner: "A"` items link to Part A pages. Part A owns those routes, pages and logic.
 *        - `visibility: "super_admin"` items are shown only to Super Admin.
 *        - Items without `requiredPermission` are available to any signed-in admin.
 * @used-by AppSidebar, SiteHeader (title fallback)
 * @spec concept.md §11, §12
 */
import type { LucideIcon } from "lucide-react"
import {
  ChartColumnIcon,
  ContactRoundIcon,
  CreditCardIcon,
  GiftIcon,
  HistoryIcon,
  LayoutDashboardIcon,
  PackageIcon,
  PartyPopperIcon,
  PercentIcon,
  RepeatIcon,
  SettingsIcon,
  ShieldCheckIcon,
  ShoppingBagIcon,
  TagsIcon,
  TruckIcon,
  UserCogIcon,
  UsersRoundIcon,
} from "lucide-react"

import { PERMISSIONS, type PermissionKey } from "@/app/config/permissions-config"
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
  requiredPermission?: PermissionKey
  /** Match the route exactly (used for index routes such as the home page). */
  end?: boolean
}

/** Finds the sidebar item registered for a route (throws if missing, to catch config drift). */
export function getSidebarItem(route: string): SidebarItem {
  const item = sidebarItems.find((candidate) => candidate.route === route)
  if (!item) throw new Error(`No sidebar item for route ${route}`)
  return item
}

export const sidebarGroups: { id: SidebarGroupId; label: string }[] = [
  { id: "main", label: appLabels.navGroups.main },
  { id: "system", label: appLabels.navGroups.system },
]

const { nav } = appLabels

export const sidebarItems: SidebarItem[] = [
  // Admin navigation (concept.md §11)
  { label: nav.home, route: ROUTES.root, icon: LayoutDashboardIcon, group: "main", owner: "B", visibility: "all", end: true },
  { label: nav.orders, route: ROUTES.orders, icon: ShoppingBagIcon, group: "main", owner: "B", visibility: "all", requiredPermission: PERMISSIONS.orders },
  { label: nav.grandmas, route: ROUTES.grandmas, icon: UsersRoundIcon, group: "main", owner: "A", visibility: "all", requiredPermission: PERMISSIONS.grandmas },
  { label: nav.products, route: ROUTES.products, icon: PackageIcon, group: "main", owner: "A", visibility: "all", requiredPermission: PERMISSIONS.products },
  { label: nav.categories, route: ROUTES.categories, icon: TagsIcon, group: "main", owner: "A", visibility: "all", requiredPermission: PERMISSIONS.categories },
  { label: nav.subscriptions, route: ROUTES.subscriptions, icon: RepeatIcon, group: "main", owner: "A", visibility: "all", requiredPermission: PERMISSIONS.subscriptions },
  { label: nav.events, route: ROUTES.events, icon: PartyPopperIcon, group: "main", owner: "B", visibility: "all", requiredPermission: PERMISSIONS.events },
  { label: nav.deliveryShipping, route: ROUTES.deliveryShipping, icon: TruckIcon, group: "main", owner: "B", visibility: "all", requiredPermission: PERMISSIONS.deliveryShipping },
  { label: nav.boxes, route: ROUTES.boxes, icon: GiftIcon, group: "main", owner: "A", visibility: "all", requiredPermission: PERMISSIONS.boxes },
  { label: nav.customers, route: ROUTES.customers, icon: ContactRoundIcon, group: "main", owner: "A", visibility: "all", requiredPermission: PERMISSIONS.customers },
  { label: nav.reports, route: ROUTES.reports, icon: ChartColumnIcon, group: "main", owner: "A", visibility: "all", requiredPermission: PERMISSIONS.reports },

  // Super Admin navigation (concept.md §12)
  { label: nav.admins, route: ROUTES.admins, icon: UserCogIcon, group: "system", owner: "B", visibility: "super_admin" },
  { label: nav.roles, route: ROUTES.roles, icon: ShieldCheckIcon, group: "system", owner: "B", visibility: "super_admin" },
  { label: nav.systemSettings, route: ROUTES.systemSettings, icon: SettingsIcon, group: "system", owner: "B", visibility: "super_admin" },
  { label: nav.paymentSettings, route: ROUTES.paymentSettings, icon: CreditCardIcon, group: "system", owner: "B", visibility: "super_admin" },
  { label: nav.commission, route: ROUTES.commission, icon: PercentIcon, group: "system", owner: "B", visibility: "super_admin" },
  { label: nav.activityLog, route: ROUTES.activityLog, icon: HistoryIcon, group: "system", owner: "B", visibility: "super_admin" },
]
