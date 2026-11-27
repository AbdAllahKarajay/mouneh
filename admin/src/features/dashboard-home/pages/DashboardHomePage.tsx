/**
 * @page DashboardHomePage
 * @feature dashboard-home
 * @purpose Dashboard landing page inside the shared layout.
 * @data None yet. Statistics and order widgets arrive in ADM-30 through the
 *       Dashboard Summary API contract.
 * @rules No mock data: shows a real empty state until the API is connected.
 * @uses EmptyState
 * @used-by router.tsx
 * @spec concept.md §11.1
 */
import { LayoutDashboardIcon } from "lucide-react"

import { dashboardHomeLabels } from "@/features/dashboard-home/labels"
import { EmptyState } from "@/shared/components/empty-state/EmptyState"

export function DashboardHomePage() {
  return (
    <div className="flex flex-1 flex-col gap-4 p-4 md:gap-6 md:p-6">
      <EmptyState
        icon={LayoutDashboardIcon}
        title={dashboardHomeLabels.emptyTitle}
        description={dashboardHomeLabels.emptyDescription}
      />
    </div>
  )
}
