/**
 * @component EmptyState
 * @feature shared
 * @purpose Generic centered message for empty, unavailable or restricted content.
 * @props icon, title, description, optional action node.
 * @rules Presentational only; callers pass Arabic text from their labels file.
 * @uses Card
 * @used-by DashboardHomePage, AccessDeniedPage, UnderConstructionPage
 */
import type { LucideIcon } from "lucide-react"
import type { ReactNode } from "react"

import { Card, CardContent } from "@/components/ui/card"

type EmptyStateProps = {
  icon: LucideIcon
  title: string
  description?: string
  action?: ReactNode
}

export function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  return (
    <Card className="flex-1 border-dashed shadow-none">
      <CardContent className="flex h-full min-h-64 flex-col items-center justify-center gap-3 text-center">
        <div className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
          <Icon className="size-6" />
        </div>
        <h2 className="text-lg font-semibold">{title}</h2>
        {description && (
          <p className="max-w-md text-sm text-muted-foreground">{description}</p>
        )}
        {action}
      </CardContent>
    </Card>
  )
}
