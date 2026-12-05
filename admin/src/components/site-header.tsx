/**
 * @component SiteHeader
 * @feature app
 * @purpose Dashboard header: sidebar toggle and current page title.
 * @data Title is read from the deepest matched route `handle.title`, falling back to the
 *       matching sidebar item label (e.g. routes still under construction).
 * @rules No hardcoded page titles here; routes and sidebar config declare them.
 *        Website look: sticky paper bar with a sand stroke, the page title bold (the site's heading weight).
 * @uses SidebarTrigger, Separator, useMatches, sidebarItems
 * @used-by DashboardLayout
 */
import { matchPath, useLocation, useMatches } from "react-router-dom"

import { sidebarItems } from "@/app/config/sidebar-config"
import type { RouteHandle } from "@/app/router/route-handle"
import { Separator } from "@/components/ui/separator"
import { SidebarTrigger } from "@/components/ui/sidebar"

function usePageTitle() {
  const matches = useMatches()
  const { pathname } = useLocation()
  for (let i = matches.length - 1; i >= 0; i--) {
    const title = (matches[i].handle as RouteHandle | undefined)?.title
    if (title) return title
  }
  return sidebarItems.find((item) =>
    matchPath({ path: item.route, end: item.end ?? false }, pathname)
  )?.label
}

export function SiteHeader() {
  const title = usePageTitle()

  return (
    <header className="sticky top-0 z-20 flex h-(--header-height) shrink-0 items-center gap-2 rounded-t-[inherit] border-b border-[var(--brand-stroke)] bg-background/90 backdrop-blur transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-(--header-height)">
      <div className="flex w-full items-center gap-1 px-4 lg:gap-2 lg:px-6">
        <SidebarTrigger className="-ms-1" />
        <Separator
          orientation="vertical"
          className="mx-2 data-[orientation=vertical]:h-4"
        />
        {title && <h1 className="truncate text-lg font-bold">{title}</h1>}
      </div>
    </header>
  )
}
