/**
 * @page DashboardHomePage
 * @feature dashboard-home
 * @purpose Dashboard landing page inside the shared layout.
 * @data None yet. Statistics and order widgets arrive in ADM-30 through the
 *       Dashboard Summary API contract.
 * @rules No mock data: shows a real empty state until the API is connected.
 * @uses Card
 * @used-by router.tsx
 * @spec concept.md §11.1
 */
import { LayoutDashboardIcon } from "lucide-react"

import { Card, CardContent } from "@/components/ui/card"
import { dashboardHomeLabels } from "@/features/dashboard-home/labels"

export function DashboardHomePage() {
  return (
    <div className="flex flex-1 flex-col gap-4 p-4 md:gap-6 md:p-6">
      <Card className="flex-1 border-dashed shadow-none">
        <CardContent className="flex h-full min-h-64 flex-col items-center justify-center gap-3 text-center">
          <div className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <LayoutDashboardIcon className="size-6" />
          </div>
          <h2 className="text-lg font-semibold">
            {dashboardHomeLabels.emptyTitle}
          </h2>
          <p className="max-w-md text-sm text-muted-foreground">
            {dashboardHomeLabels.emptyDescription}
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
