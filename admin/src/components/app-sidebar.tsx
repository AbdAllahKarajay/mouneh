/**
 * @component AppSidebar
 * @feature app
 * @purpose Dashboard sidebar adapted from the shadcn dashboard-01 block.
 * @props Accepts all shadcn Sidebar props (variant, side, dir, ...).
 * @data Navigation items come from app/config/sidebar-config.ts.
 * @rules No demo data. The user menu (NavUser) is rendered once auth provides a real user (ADM-04).
 * @uses NavMain, Sidebar
 * @used-by DashboardLayout
 * @spec concept.md §11, §12
 */
import * as React from "react"
import { Link } from "react-router-dom"
import { CookingPotIcon } from "lucide-react"

import { sidebarItems } from "@/app/config/sidebar-config"
import { appLabels } from "@/app/labels"
import { ROUTES } from "@/app/router/paths"
import { NavMain } from "@/components/nav-main"
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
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
                <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                  <CookingPotIcon className="size-4" />
                </div>
                <div className="grid flex-1 text-start leading-tight">
                  <span className="truncate text-base font-semibold">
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
        <NavMain items={sidebarItems} />
      </SidebarContent>
    </Sidebar>
  )
}
