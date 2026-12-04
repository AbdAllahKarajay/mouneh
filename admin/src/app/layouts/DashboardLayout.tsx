/**
 * @component DashboardLayout
 * @feature app
 * @purpose Shared shell for every dashboard page (Admin and Super Admin).
 * @data None. Pages render inside the Outlet.
 * @rules Built from the shadcn dashboard-01 block structure; do not replace the sidebar.
 *        RTL: the sidebar sits on the right (side="right", dir="rtl").
 *        Each page rises in when the path changes (m-enter, keyed by pathname); still under reduced motion.
 * @uses AppSidebar, SiteHeader, DevPreviewBanner, SidebarProvider, SidebarInset
 * @used-by router.tsx
 * @spec concept.md §11, §12
 */
import { Outlet, useLocation } from "react-router-dom"

import { DevPreviewBanner } from "@/app/components/DevPreviewBanner"
import { AppSidebar } from "@/components/app-sidebar"
import { SiteHeader } from "@/components/site-header"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"

export function DashboardLayout() {
  const { pathname } = useLocation()
  return (
    <SidebarProvider
      style={
        {
          "--sidebar-width": "calc(var(--spacing) * 72)",
          "--header-height": "calc(var(--spacing) * 12)",
        } as React.CSSProperties
      }
    >
      <AppSidebar variant="inset" side="right" dir="rtl" />
      <SidebarInset>
        <SiteHeader />
        <DevPreviewBanner />
        <div className="flex flex-1 flex-col">
          <div className="@container/main flex flex-1 flex-col gap-2">
            <div key={pathname} className="m-enter flex flex-1 flex-col gap-2">
              <Outlet />
            </div>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
