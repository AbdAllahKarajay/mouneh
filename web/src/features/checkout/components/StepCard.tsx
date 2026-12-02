/**
 * @component StepCard, Notice, ContinueButton, ChoiceCard, StepData
 * @feature checkout
 * @purpose Accordion card of one checkout step (locked / open / done with «تعديل») and the small pieces steps share.
 * @rules - locked: faded with «أكمل الخطوة السابقة»; open: 2px burgundy border; done: cream with summary text.
 *        - StepData shows loading / error + retry for a reference query before rendering its children.
 * @used-by CheckoutFlow, steps
 * @spec Figma «إتمام الطلب»
 */
import type { ReactNode } from "react"
import { Check, LoaderCircle, Lock } from "lucide-react"
import { cn } from "@/lib/utils"
import { FormAlert, SubmitButton } from "@/shared/ui/feedback"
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
  children?: ReactNode
}

export function StepCard({ number, title, openTitle, state, summary, fixedNote, onEdit, children }: StepCardProps) {
  const heading = (
    <h2 className="flex min-w-0 items-center gap-3.5 text-[22px] leading-tight font-bold text-brand-ink">
      <span
        className={cn(
          "grid size-10 shrink-0 place-items-center rounded-full text-base leading-none font-light",
          state === "done" && "bg-brand-olive text-brand-cream",
          state === "open" && "bg-brand-burgundy text-brand-cream",
          state === "locked" && "bg-brand-sand text-(--b-text-soft)",
        )}
      >
        {state === "done" ? <Check className="size-[18px]" strokeWidth={1.75} aria-hidden="true" /> : number}
      </span>
      {state === "open" ? openTitle : title}
    </h2>
  )

  if (state === "open") {
    return (
      <section aria-label={openTitle} className="rounded-[20px] border-2 border-brand-burgundy bg-(--b-surface) px-4 py-[18px] sm:px-[22px]">
        {heading}
        <div className="pt-4 pb-1">{children}</div>
      </section>
    )
  }

  return (
    <section
      aria-label={title}
      className={cn(
        "flex min-h-[78px] flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-[20px] border border-(--b-stroke) bg-brand-cream px-4 py-3 sm:px-[22px]",
        state === "locked" && "opacity-50",
      )}
    >
      {heading}
      {state === "locked" || fixedNote ? (
        <p className="flex items-center gap-4 text-base leading-tight font-light text-(--b-text-soft)">
          <Lock className="size-4 shrink-0" aria-hidden="true" />
          {state === "locked" ? L.locked : fixedNote}
        </p>
      ) : (
        <p className="flex min-w-0 items-center gap-4 ps-[54px] text-base leading-tight font-light text-(--b-text-soft) sm:ps-0">
          <span className="min-w-0 wrap-anywhere">{summary}</span>
          {onEdit && (
            <button
              type="button"
              onClick={onEdit}
              className="shrink-0 rounded-sm text-lg leading-none font-normal text-brand-burgundy outline-none hover:underline focus-visible:ring-2 focus-visible:ring-brand-orange"
            >
              {L.edit}
            </button>
          )}
        </p>
      )}
    </section>
  )
}

type NoticeProps = { tone: "olive" | "orange" | "sand"; className?: string; children: ReactNode }

export function Notice({ tone, className, children }: NoticeProps) {
  return (
    <p
      className={cn(
        "rounded-[14px] px-[18px] py-3.5 text-base leading-snug font-light",
        tone === "olive" && "border border-brand-olive/25 bg-brand-olive/18 text-brand-olive",
        tone === "orange" && "border border-brand-orange/40 bg-(--b-notice) text-(--b-notice-text)",
        tone === "sand" && "bg-brand-sand text-(--b-text-soft)",
        className,
      )}
    >
      {children}
    </p>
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
        "flex cursor-pointer items-center gap-3 rounded-[16px] border border-(--b-stroke) bg-(--b-field) px-4 transition-colors has-checked:border-brand-burgundy has-checked:bg-brand-burgundy/6 has-focus-visible:ring-2 has-focus-visible:ring-brand-orange has-disabled:cursor-not-allowed has-disabled:opacity-60",
        className,
      )}
    >
      <input type="radio" name={name} checked={checked} disabled={disabled} onChange={onChange} className="peer sr-only" />
      <RadioDot />
      {children}
    </label>
  )
}

type Query = { isPending: boolean; isError: boolean; refetch: () => unknown }

export function StepData({ queries, children }: { queries: Query[]; children: () => ReactNode }) {
  const failed = queries.filter((q) => q.isError)
  if (failed.length) {
    return (
      <div className="flex flex-col items-start gap-3">
        <FormAlert className="w-full">{L.loadError}</FormAlert>
        <SubmitButton type="button" className="w-fit" onClick={() => failed.forEach((q) => void q.refetch())}>
          {L.retry}
        </SubmitButton>
      </div>
    )
  }
  if (queries.some((q) => q.isPending)) {
    return (
      <p role="status" className="flex items-center gap-2 py-4 text-base font-light text-(--b-text-soft)">
        <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />
        {L.loading}
      </p>
    )
  }
  return children()
}
