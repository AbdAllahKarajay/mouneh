/**
 * @component StepCard, ContinueButton, ChoiceCard
 * @feature checkout
 * @purpose Accordion card of one checkout step (locked / open / done with «تعديل») and the small pieces steps share.
 * @rules - locked: faded with «أكمل الخطوة السابقة»; open: 2px burgundy border; done: cream with summary text.
 *        - Motion: an opened step rises in (m-enter), or drops in when the customer went back to edit it (`back`); a
 *          done step fades its summary in and pops its ✓. «تعديل» keeps its grid cell, so nothing moves under it.
 *        - A just-completed step glows olive once (m-done-glow) and its number turns into a drawn ✓.
 *        - ChoiceCard: border and tint change smoothly, the radio dot grows in, and the card settles in softly when picked (m-select).
 * @used-by CheckoutFlow, steps
 * @spec Figma «إتمام الطلب»
 */
import "@/shared/styles/motion.css"
import type { CSSProperties, ReactNode } from "react"
import { Check, Lock } from "lucide-react"
import { cn } from "@/lib/utils"
import { SubmitButton } from "@/shared/ui/feedback"
import { RadioDot } from "@/shared/ui/form"
import { CHECKOUT_LABELS as L } from "../labels"

type StepCardProps = {
  number: number
  title: string
  openTitle: string
  state: "locked" | "open" | "done"
  summary?: string
  /** Replaces «تعديل» when the step cannot be edited (event gift step). */
  fixedNote?: string
  onEdit?: () => void
  /** Opened by going back («تعديل»): the content drops in instead of rising. */
  back?: boolean
  children?: ReactNode
}

export function StepCard({ number, title, openTitle, state, summary, fixedNote, onEdit, back, children }: StepCardProps) {
  const heading = (
    <h2 className="flex min-w-0 items-center gap-3.5 text-[22px] leading-tight font-bold text-brand-ink">
      <span
        className={cn(
          "grid size-10 shrink-0 place-items-center rounded-full text-base leading-none font-light transition-colors duration-300",
          state === "done" && "bg-brand-olive text-brand-cream",
          state === "open" && "bg-brand-burgundy text-brand-cream",
          state === "locked" && "bg-brand-sand text-(--b-text-soft)",
        )}
      >
        {state === "done" ? (
          <Check className="m-draw size-[18px]" style={{ "--m-path": 24 } as CSSProperties} strokeWidth={1.75} aria-hidden="true" />
        ) : (
          number
        )}
      </span>
      {state === "open" ? openTitle : title}
    </h2>
  )

  if (state === "open") {
    return (
      <section aria-label={openTitle} className={cn(back ? "m-enter-down" : "m-enter", "rounded-[20px] border-2 border-brand-burgundy bg-(--b-surface) px-4 py-[18px] sm:px-[22px]")}>
        {heading}
        <div className="pt-4 pb-1">{children}</div>
      </section>
    )
  }

  if (state === "locked" || fixedNote) {
    return (
      <section
        aria-label={title}
        className={cn(
          "flex min-h-[78px] flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-[20px] border border-(--b-stroke) bg-brand-cream px-4 py-3 sm:px-[22px]",
          state === "locked" && "opacity-50",
        )}
      >
        {heading}
        <p className="flex items-center gap-4 text-base leading-tight font-light text-(--b-text-soft)">
          <Lock className="size-4 shrink-0" aria-hidden="true" />
          {state === "locked" ? L.locked : fixedNote}
        </p>
      </section>
    )
  }

  // Done: heading, summary and «تعديل» sit in their own grid cells, so «تعديل» stays at the end of the card
  // whatever the summary length. Mobile: «تعديل» beside the heading, the summary on its own row below.
  return (
    <section
      aria-label={title}
      className="m-done-glow grid min-h-[78px] grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 rounded-[20px] border border-(--b-stroke) bg-brand-cream px-4 py-3 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:px-[22px]"
    >
      {heading}
      <p className="m-fade col-span-2 row-start-2 ps-[54px] text-base leading-tight font-light wrap-anywhere text-(--b-text-soft) sm:col-span-1 sm:col-start-2 sm:row-start-1 sm:ps-0 sm:text-end">
        {summary}
      </p>
      {onEdit && (
        <button
          type="button"
          onClick={onEdit}
          className="col-start-2 row-start-1 min-h-10 shrink-0 rounded-sm px-1 text-lg leading-none font-normal text-brand-burgundy outline-none hover:underline focus-visible:ring-2 focus-visible:ring-brand-orange sm:col-start-3"
        >
          {L.edit}
        </button>
      )}
    </section>
  )
}

export function ContinueButton({ loading, children = L.continue }: { loading?: boolean; children?: ReactNode }) {
  return (
    <SubmitButton loading={loading} className="mt-4 w-fit px-[18px]">
      {children}
    </SubmitButton>
  )
}

type ChoiceCardProps = {
  name: string
  checked: boolean
  disabled?: boolean
  onChange: () => void
  className?: string
  children: ReactNode
}

/** Radio row: burgundy border + pink tint when checked. */
export function ChoiceCard({ name, checked, disabled, onChange, className, children }: ChoiceCardProps) {
  return (
    <label
      className={cn(
        "m-select flex cursor-pointer items-center gap-3 rounded-[16px] border border-(--b-stroke) bg-(--b-field) px-4 transition-colors duration-200 has-checked:border-brand-burgundy has-checked:bg-brand-burgundy/6 has-focus-visible:ring-2 has-focus-visible:ring-brand-orange has-disabled:cursor-not-allowed has-disabled:opacity-60",
        className,
      )}
    >
      <input type="radio" name={name} checked={checked} disabled={disabled} onChange={onChange} className="peer sr-only" />
      <RadioDot />
      {children}
    </label>
  )
}
