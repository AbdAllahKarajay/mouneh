/**
 * @page UnderConstructionPage
 * @feature app
 * @purpose Placeholder for dashboard routes that have no page yet (Part A or Part B).
 * @rules No mock data. Lives in app/, never inside Part A feature folders.
 *        Removed per route once the owning team registers the real page.
 * @uses EmptyState, Button
 * @used-by router.tsx (catch-all inside DashboardLayout)
 */
import { ConstructionIcon } from "lucide-react"
import { Link } from "react-router-dom"

import { appLabels } from "@/app/labels"
import { ROUTES } from "@/app/router/paths"
import { Button } from "@/components/ui/button"
import { EmptyState } from "@/shared/components/empty-state/EmptyState"

export function UnderConstructionPage() {
  const labels = appLabels.underConstruction
  return (
    <div className="flex flex-1 flex-col p-4 md:p-6">
      <EmptyState
        icon={ConstructionIcon}
        title={labels.title}
        description={labels.description}
        action={
          <Button asChild variant="outline">
            <Link to={ROUTES.root}>{labels.backHome}</Link>
          </Button>
        }
      />
    </div>
  )
}
