/**
 * @component NavMain
 * @feature app
 * @purpose Renders one sidebar navigation group with active route state.
 * @props label: group title (optional); items: sidebar items already filtered by access.
 * @rules Active state is derived from the current route, never hardcoded.
 *        Does not evaluate permissions (AppSidebar filters items first).
 * @uses SidebarGroup, SidebarMenuButton, NavLink
 * @used-by AppSidebar
 */
import { matchPath, NavLink, useLocation } from "react-router-dom"

import type { SidebarItem } from "@/app/config/sidebar-config"
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"

export function NavMain({ label, items }: { label?: string; items: SidebarItem[] }) {
  const { pathname } = useLocation()
  const { isMobile, setOpenMobile } = useSidebar()

  return (
    <SidebarGroup>
      {label && <SidebarGroupLabel>{label}</SidebarGroupLabel>}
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
