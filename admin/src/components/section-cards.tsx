/**
 * @component SectionCards
 * @feature app (dashboard-01 block, adapted)
 * @purpose Statistic cards grid from the shadcn dashboard-01 block, fed by props.
 * @props items: [{ label, value, icon?, hint?, href? }].
 * @rules Block styling kept; demo numbers and trend badges removed (no mock data).
 *        `value === null` renders "—" with the hint (e.g. data not provided yet).
 *        Motion: cards rise one after the other (m-stagger); a number that changes fades in anew (m-fade).
 * @uses Card
 * @used-by DashboardHomePage
 */
import type { LucideIcon } from "lucide-react"
import { Link } from "react-router-dom"

import { Card, CardAction, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"

export type SectionCardItem = {
  label: string
  value: number | null
  icon?: LucideIcon
  hint?: string
  href?: string
}

const numberFormatter = new Intl.NumberFormat("ar-u-nu-latn")

export function SectionCards({ items, className }: { items: readonly SectionCardItem[]; className?: string }) {
  return (
    <div
      className={cn(
        "m-stagger grid grid-cols-1 gap-4 *:data-[slot=card]:bg-gradient-to-t *:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card *:data-[slot=card]:shadow-xs @xl/main:grid-cols-2 @5xl/main:grid-cols-4 dark:*:data-[slot=card]:bg-card",
        className
      )}
    >
      {items.map(({ label, value, icon: Icon, hint, href }) => {
        const title = (
          <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
            <span key={value ?? "none"} className="m-fade inline-block">
              {value === null ? "—" : numberFormatter.format(value)}
            </span>
          </CardTitle>
        )
        return (
          <Card key={label} className="@container/card">
            <CardHeader>
              <CardDescription>{label}</CardDescription>
              {href ? (
                <Link to={href} className="w-fit rounded-sm hover:text-primary focus-visible:outline-2">
                  {title}
                </Link>
              ) : (
                title
              )}
              {Icon && (
                <CardAction>
                  <Icon className="size-5 text-primary" aria-hidden="true" />
                </CardAction>
              )}
            </CardHeader>
            {hint && <CardFooter className="text-xs text-muted-foreground">{hint}</CardFooter>}
          </Card>
        )
      })}
    </div>
  )
}
