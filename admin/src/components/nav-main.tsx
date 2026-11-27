/**
 * @component NavMain
 * @feature app
 * @purpose Renders the main sidebar navigation with active route state.
 * @props items: sidebar items from sidebar-config.ts.
 * @rules Active state is derived from the current route, never hardcoded.
 * @uses SidebarMenu, SidebarMenuButton, NavLink
 * @used-by AppSidebar
 */
import { matchPath, NavLink, useLocation } from "react-router-dom"

import type { SidebarItem } from "@/app/config/sidebar-config"
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"

export function NavMain({ items }: { items: SidebarItem[] }) {
  const { pathname } = useLocation()
  const { isMobile, setOpenMobile } = useSidebar()

  return (
    <SidebarGroup>
      <SidebarGroupContent className="flex flex-col gap-2">
        <SidebarMenu>
          {items.map((item) => {
            const isActive = Boolean(
              matchPath({ path: item.route, end: item.end ?? false }, pathname)
            )
            return (
              <SidebarMenuItem key={item.route}>
                <SidebarMenuButton
                  asChild
                  tooltip={item.label}
                  isActive={isActive}
                >
                  <NavLink
                    to={item.route}
                    end={item.end}
                    onClick={() => isMobile && setOpenMobile(false)}
                  >
                    <item.icon />
                    <span>{item.label}</span>
                  </NavLink>
                </SidebarMenuButton>
              </SidebarMenuItem>
            )
          })}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  )
}
