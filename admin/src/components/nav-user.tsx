/**
 * @component NavUser
 * @feature app
 * @purpose Sidebar footer menu for the signed-in admin (adapted from dashboard-01 NavUser).
 * @props session: AuthSession from the Backend; onLogout: logout action from useAuth.
 * @rules Shows only Backend-provided data. Account/Billing/Notifications items from the block
 *        were removed (not in scope).
 *        No "my account / password / phone" item on purpose: since 2026-12-05 PATCH /me, /me/phone/* and
 *        PUT /me/password are customer-only (403 for admins); an admin is edited from the Super Admin screen.
 * @uses Avatar, DropdownMenu, SidebarMenuButton, useDirection
 * @used-by AppSidebar
 */
import { EllipsisVerticalIcon, LogOutIcon } from "lucide-react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { useDirection } from "@/components/ui/direction"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"
import { authLabels } from "@/features/auth/labels"
import type { AuthSession } from "@/shared/types/auth"

function initials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("")
}

export function NavUser({
  session,
  onLogout,
}: {
  session: AuthSession
  onLogout: () => void
}) {
  const { isMobile } = useSidebar()
  const direction = useDirection()
  const { user, role } = session
  const roleLabel = role === "super_admin" ? authLabels.userMenu.superAdmin : authLabels.userMenu.admin
  const subtitle = roleLabel

  const identity = (
    <>
      <Avatar className="h-8 w-8 rounded-lg">
        <AvatarFallback className="rounded-lg">{initials(user.name)}</AvatarFallback>
      </Avatar>
      <div className="grid flex-1 text-start text-sm leading-tight">
        <span className="truncate font-medium">{user.name}</span>
        <span className="truncate text-xs text-muted-foreground">{subtitle}</span>
      </div>
    </>
  )

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu dir={direction}>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size="lg"
              className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
            >
              {identity}
              <EllipsisVerticalIcon className="ms-auto size-4" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg"
            side={isMobile ? "bottom" : direction === "rtl" ? "left" : "right"}
            align="end"
            sideOffset={4}
          >
            <DropdownMenuLabel className="p-0 font-normal">
              <div className="flex items-center gap-2 px-1 py-1.5 text-start text-sm">
                {identity}
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" onSelect={onLogout}>
              <LogOutIcon />
              {authLabels.userMenu.logout}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
