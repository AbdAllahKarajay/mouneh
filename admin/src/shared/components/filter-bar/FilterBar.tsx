/**
 * @component FilterBar
 * @feature shared
 * @purpose The one tab / filter bar of the dashboard, the same as the website FilterTabs: a cream box (radius 14,
 *          sand stroke, padding 8) holding paper buttons; the chosen one is burgundy. Used for page tabs (links),
 *          in-page tabs and quick filters, so every bar in the dashboard looks and moves the same.
 * @props label (accessible name), items ({ id, label, icon?, count?, to?, end? }), value (chosen id, for buttons),
 *        onChange(id) (buttons), kind ("filters" → aria-pressed group, "tabs" → tablist), className.
 * @rules - An item with `to` is a NavLink: the route decides which one is chosen (value is ignored for it).
 *        - Buttons share the width (grow from a zero basis) and never shrink below their label, so on a narrow
 *          screen they wrap onto a full new row (two per row below sm) instead of scrolling.
 *        - A count chip is burgundy when it has something, quiet when 0, light on the chosen button.
 *        Motion: colors cross-fade and the button presses in (m-press).
 * @used-by AttentionBoard, OrdersViewsNav, SubscriptionsLayout
 */
import type { LucideIcon } from "lucide-react"
import type { ReactNode } from "react"
import { NavLink } from "react-router-dom"

import { cn } from "@/lib/utils"

export type FilterBarItem = {
  id: string
  label: ReactNode
  icon?: LucideIcon
  count?: number
  to?: string
  end?: boolean
}

const bar = "flex flex-wrap gap-2 rounded-[14px] border border-[var(--brand-stroke)] bg-[var(--brand-cream)] p-2"
const tab =
  "m-press flex min-h-10 min-w-fit grow basis-0 items-center justify-center gap-2 rounded-[8px] px-3 text-sm font-light whitespace-nowrap outline-none focus-visible:ring-2 focus-visible:ring-ring max-sm:basis-[calc(50%-0.25rem)]"
const tabIdle = "bg-[var(--brand-paper)] text-foreground hover:bg-[var(--brand-sand-soft)]"
const tabActive = "bg-primary text-primary-foreground hover:bg-primary"

function Content({ item, active }: { item: FilterBarItem; active: boolean }) {
  const Icon = item.icon
  return (
    <>
      {Icon && <Icon className="size-4 shrink-0" aria-hidden="true" />}
      {item.label}
      {item.count !== undefined && (
        <span
          className={cn(
            "min-w-6 rounded-full px-1.5 text-center text-xs leading-5 tabular-nums",
            active
              ? "bg-primary-foreground/20"
              : item.count > 0
                ? "bg-primary text-primary-foreground"
                : "bg-[var(--brand-cream)] text-muted-foreground"
          )}
        >
          {item.count}
        </span>
      )}
    </>
  )
}

export function FilterBar({
  label,
  items,
  value,
  onChange,
  kind = "filters",
  className,
}: {
  label: string
  items: readonly FilterBarItem[]
  value?: string
  onChange?: (id: string) => void
  kind?: "filters" | "tabs"
  className?: string
}) {
  const links = items.some((item) => item.to)
  const Root = links ? "nav" : "div"

  return (
    <Root
      aria-label={label}
      role={links ? undefined : kind === "tabs" ? "tablist" : "group"}
      className={cn(bar, className)}
    >
      {items.map((item) => {
        if (item.to) {
          return (
            <NavLink key={item.id} to={item.to} end={item.end} className={({ isActive }) => cn(tab, isActive ? tabActive : tabIdle)}>
              {({ isActive }) => <Content item={item} active={isActive} />}
            </NavLink>
          )
        }
        const active = item.id === value
        return (
          <button
            key={item.id}
            type="button"
            {...(kind === "tabs" ? { role: "tab", "aria-selected": active } : { "aria-pressed": active })}
            onClick={() => onChange?.(item.id)}
            className={cn(tab, active ? tabActive : tabIdle)}
          >
            <Content item={item} active={active} />
          </button>
        )
      })}
    </Root>
  )
}
