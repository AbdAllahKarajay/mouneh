/**
 * @component OrderSection
 * @feature orders
 * @purpose Titled card used by every block of the order details page (icon in a cream circle).
 * @props title, icon, children, className.
 * @uses Card
 * @used-by OrderDetailsPage
 */
import type { LucideIcon } from "lucide-react"
import type { ReactNode } from "react"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export function OrderSection({
  title,
  icon: Icon,
  children,
  className,
}: {
  title: string
  icon: LucideIcon
  children: ReactNode
  className?: string
}) {
  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base font-bold">
          <span className="grid size-8 place-items-center rounded-full bg-[var(--brand-cream)] text-primary">
            <Icon className="size-4" aria-hidden="true" />
          </span>
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  )
}
