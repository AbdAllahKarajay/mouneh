/**
 * @component AppSidebar
 * @feature app
 * @purpose Dashboard sidebar adapted from the shadcn dashboard-01 block.
 * @props Accepts all shadcn Sidebar props (variant, side, dir, ...).
 * @data Navigation items and groups come from app/config/sidebar-config.ts;
 *       the signed-in admin comes from useAuth / useAccess.
 * @rules No demo data. Items the admin is not allowed to access are hidden
 *        (hiding is not protection: routes are guarded by RequirePermission).
 * @uses BrandLogo, NavMain, NavUser, Sidebar, useAccess, useAuth, filterByAccess
 * @used-by DashboardLayout
 */
import * as React from "react"
import { Link } from "react-router-dom"

import { BrandLogo } from "@/app/components/BrandLogo"
import { sidebarGroups, sidebarItems } from "@/app/config/sidebar-config"
import { appLabels } from "@/app/labels"
import { ROUTES } from "@/app/router/paths"
import { NavMain } from "@/components/nav-main"
import { NavUser } from "@/components/nav-user"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { useAuth } from "@/shared/hooks/useAuth"
import { useAccess } from "@/shared/hooks/usePermission"
import { filterByAccess, meetsRequirement } from "@/shared/lib/permissions/access"

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const access = useAccess()
  const { session, logout } = useAuth()
  // A section shows when it or any of its sub-pages is allowed; sub-pages are filtered too.
  const visibleItems = sidebarItems.flatMap((item) => {
    const children = filterByAccess(item.children ?? [], access)
    return meetsRequirement(access, item) || children.length > 0 ? [{ ...item, children }] : []
  })

  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              size="lg"
              className="data-[slot=sidebar-menu-button]:p-1.5!"
            >
              <Link to={ROUTES.root}>
                <BrandLogo size="sm" />
                <div className="grid flex-1 text-start leading-tight">
                  <span className="truncate text-base font-bold text-primary">
                    {appLabels.brandName}
                  </span>
                  <span className="truncate text-xs text-muted-foreground">
                    {appLabels.brandSubtitle}
                  </span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        {sidebarGroups.map((group) => {
          const items = visibleItems.filter((item) => item.group === group.id)
          return items.length > 0 ? (
            <NavMain key={group.id} label={group.label} items={items} />
          ) : null
        })}
      </SidebarContent>
      {session && (
        <SidebarFooter>
          <NavUser session={session} onLogout={logout} />
        </SidebarFooter>
      )}
    </Sidebar>
  )
}
