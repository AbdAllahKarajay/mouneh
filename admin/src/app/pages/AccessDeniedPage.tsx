/**
 * @page AccessDeniedPage
 * @feature app
 * @purpose 403 screen shown when an admin opens a route they are not allowed to access.
 * @rules Policy (Farah, 2026-11-27): show 403 in place, do not redirect.
 * @uses EmptyState, Button
 * @used-by RequirePermission
 */
import { ShieldXIcon } from "lucide-react"
import { Link } from "react-router-dom"

import { appLabels } from "@/app/labels"
import { ROUTES } from "@/app/router/paths"
import { Button } from "@/components/ui/button"
import { EmptyState } from "@/shared/components/empty-state/EmptyState"

export function AccessDeniedPage() {
  const labels = appLabels.accessDenied
  return (
    <div className="flex flex-1 flex-col p-4 md:p-6">
      <EmptyState
        icon={ShieldXIcon}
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
