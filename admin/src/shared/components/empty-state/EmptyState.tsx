/**
 * @component EmptyState
 * @feature shared
 * @purpose Generic centered message for empty, unavailable or restricted content.
 * @props icon, title, description, optional action node, `bordered` for standalone pages.
 * @rules Presentational only; callers pass Arabic text from their labels file.
 * @uses shadcn Empty
 * @used-by DashboardHomePage, AccessDeniedPage, UnderConstructionPage, DataTable
 */
import type { LucideIcon } from "lucide-react"
import type { ReactNode } from "react"

import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { cn } from "@/lib/utils"

type EmptyStateProps = {
  icon: LucideIcon
  title: string
  description?: string
  action?: ReactNode
  bordered?: boolean
  className?: string
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  bordered = true,
  className,
}: EmptyStateProps) {
  return (
    <Empty className={cn(bordered && "flex-1 border border-dashed bg-card", className)}>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Icon />
        </EmptyMedia>
        <EmptyTitle>{title}</EmptyTitle>
        {description && <EmptyDescription>{description}</EmptyDescription>}
      </EmptyHeader>
      {action && <EmptyContent>{action}</EmptyContent>}
    </Empty>
  )
}
