/**
 * @component NavMain
 * @feature app
 * @purpose Renders one sidebar navigation group with active route state.
 * @props label: group title (optional); items: sidebar items already filtered by access.
 * @rules Active state is derived from the current route, never hardcoded.
 *        Does not evaluate permissions (AppSidebar filters items and sub-items first).
 *        Sub-pages (`children`) are listed under their section, always expanded.
 * @uses SidebarGroup, SidebarMenuButton, SidebarMenuSub, NavLink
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
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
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
            const onChild = item.children?.some((child) => matchPath({ path: child.route, end: false }, pathname))
            const isActive = !onChild && Boolean(matchPath({ path: item.route, end: item.end ?? false }, pathname))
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
                {item.children && item.children.length > 0 && (
                  <SidebarMenuSub>
                    {item.children.map((child) => (
                      <SidebarMenuSubItem key={child.route}>
                        <SidebarMenuSubButton asChild isActive={Boolean(matchPath({ path: child.route, end: false }, pathname))}>
                          <NavLink to={child.route} onClick={() => isMobile && setOpenMobile(false)}>
                            <child.icon />
                            <span>{child.label}</span>
                          </NavLink>
                        </SidebarMenuSubButton>
                      </SidebarMenuSubItem>
                    ))}
                  </SidebarMenuSub>
                )}
              </SidebarMenuItem>
            )
          })}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  )
}
