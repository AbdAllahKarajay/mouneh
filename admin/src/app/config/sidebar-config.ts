/**
 * @config sidebarItems
 * @feature app
 * @purpose Central navigation items rendered by AppSidebar.
 * @rules Minimal shell for ADM-01. Permission metadata, groups and the full
 *        Admin / Super Admin navigation are added in ADM-02.
 * @used-by AppSidebar
 */
import type { LucideIcon } from "lucide-react"
import { LayoutDashboardIcon } from "lucide-react"

import { appLabels } from "@/app/labels"
import { ROUTES } from "@/app/router/paths"

export type SidebarItem = {
  label: string
  route: string
  icon: LucideIcon
  /** Match the route exactly (used for index routes such as the home page). */
  end?: boolean
}

export const sidebarItems: SidebarItem[] = [
  {
    label: appLabels.nav.home,
    route: ROUTES.root,
    icon: LayoutDashboardIcon,
    end: true,
  },
]
