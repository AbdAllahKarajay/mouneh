/**
 * @component SectionCard
 * @feature shared
 * @purpose Titled card for detail pages: the icon sits in a cream circle, bold title, optional
 *          description and an action at the end of the header (website card look).
 * @props title, icon (LucideIcon), description?, action?, children, className?.
 * @uses Card
 * @used-by OrderSection, CustomerProfilePage, CustomerHistorySections, other detail pages
 */
import type { LucideIcon } from "lucide-react"
import type { ReactNode } from "react"

import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export function SectionCard({
  title,
  icon: Icon,
  description,
  action,
  children,
  className,
}: {
  title: string
  icon: LucideIcon
  description?: ReactNode
  action?: ReactNode
  children: ReactNode
  className?: string
}) {
  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base font-bold">
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[var(--brand-cream)] text-primary">
            <Icon className="size-4" aria-hidden="true" />
          </span>
          {title}
        </CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
        {action && <CardAction>{action}</CardAction>}
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  )
}
