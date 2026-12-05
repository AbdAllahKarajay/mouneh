/**
 * @component FilterTabs
 * @module shared/ui
 * @purpose The «اشتراكاتي» filter bar used by every account list: cream box (radius 14, 1px --b-stroke, padding 8)
 *          with sand buttons (radius 12, Figma update 2026-12-05), the selected one burgundy.
 * @rules - The bar takes the whole width; the buttons share it equally (grow from a zero basis).
 *        - A button never shrinks below its label (min-w-fit), so on a narrow screen the buttons wrap onto a new row
 *          that is again filled edge to edge, instead of squeezing the text or scrolling. Below sm two per row
 *          (four tabs = 2 + 2, not 3 + 1).
 *        Motion: colors cross-fade (220ms) and the button presses in (m-press).
 * @used-by MySubscriptionsPage, OrdersPage
 * @spec Figma «اشتراكاتي»
 */
import "@/shared/styles/b-tokens.css"
import "@/shared/styles/motion.css"
import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

const filterBar = "flex flex-wrap gap-2 rounded-[14px] border border-(--b-stroke) bg-brand-cream p-2"

const filterTab =
  "flex min-h-[41px] min-w-fit grow basis-0 items-center justify-center max-sm:basis-[calc(50%-0.25rem)] gap-2 rounded-[12px] bg-brand-sand px-3 text-sm leading-tight font-light whitespace-nowrap text-brand-ink outline-none m-press hover:bg-brand-sand/70 focus-visible:ring-2 focus-visible:ring-brand-orange sm:text-base"

const filterTabActive = "bg-brand-burgundy text-brand-cream hover:bg-brand-burgundy"

type FilterTabsProps<T> = {
  label: string
  items: readonly T[]
  value: T
  onChange: (value: T) => void
  render: (item: T) => ReactNode
  className?: string
}

export function FilterTabs<T extends string | boolean>({ label, items, value, onChange, render, className }: FilterTabsProps<T>) {
  return (
    <div role="group" aria-label={label} className={cn(filterBar, className)}>
      {items.map((item) => (
        <button
          key={String(item)}
          type="button"
          aria-pressed={item === value}
          onClick={() => onChange(item)}
          className={cn(filterTab, item === value && filterTabActive)}
        >
          {render(item)}
        </button>
      ))}
    </div>
  )
}
