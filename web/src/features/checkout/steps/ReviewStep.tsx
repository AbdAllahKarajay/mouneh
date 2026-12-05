/**
 * @component ReviewStep
 * @feature checkout
 * @purpose Step 5: one line per previous step and the confirm button with the server total.
 * @rules With electronic payment and no card in memory (page reloaded), confirm stays disabled and a notice leads back
 *        to the payment step (`onCardMissing`).
 * @used-by CheckoutFlow
 * @spec Figma «مراجعة الطلب»
 */
import { formatMoney } from "@/shared/lib/format"
import { SubmitButton } from "@/shared/ui/feedback"
import { Field, TextArea } from "@/shared/ui/form"
import { Notice } from "@/shared/ui/Notice"
import { CHECKOUT_LABELS } from "../labels"

const L = CHECKOUT_LABELS.review

type ReviewStepProps = {
  rows: { label: string; value: string }[]
  total: number
  busy: boolean
  canConfirm: boolean
  onCardMissing?: () => void
  notes: string
  onNotesChange: (notes: string) => void
  onConfirm: () => void
}

export function ReviewStep({ rows, total, busy, canConfirm, onCardMissing, notes, onNotesChange, onConfirm }: ReviewStepProps) {
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        onConfirm()
      }}
    >
      <dl>
        {rows.map((row) => (
          <div
            key={row.label}
            className="flex min-h-[52px] items-center justify-between gap-4 border-b border-dashed border-brand-sand py-3 text-lg leading-snug font-light last:border-0"
          >
            <dt className="shrink-0 text-(--b-text-soft)">{row.label}</dt>
            <dd className="min-w-0 text-end wrap-anywhere">{row.value}</dd>
          </div>
        ))}
      </dl>
      <Field label="ملاحظات الطلب (اختياري)" className="mt-4">
        {(ids) => <TextArea {...ids} value={notes} onChange={(event) => onNotesChange(event.target.value)} maxLength={1000} disabled={busy} />}
      </Field>
      {onCardMissing && (
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
          <Notice tone="orange" role="alert" className="flex-1">
            {CHECKOUT_LABELS.card.missing}
          </Notice>
          <button type="button" onClick={onCardMissing} className="text-base font-bold text-brand-burgundy underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-brand-orange">
            {CHECKOUT_LABELS.card.fill}
          </button>
        </div>
      )}
      <SubmitButton loading={busy} disabled={!canConfirm} className="mt-4">
        {L.confirm(formatMoney(total))}
      </SubmitButton>
    </form>
  )
}
