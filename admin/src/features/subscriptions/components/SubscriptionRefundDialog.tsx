import { useQueryClient } from "@tanstack/react-query"
import { useState } from "react"
import { z } from "zod"

import { useRecordRefund, useReviewCancellation } from "@/features/subscriptions/hooks/useSubscriptions"
import { subscriptionLabels as L } from "@/features/subscriptions/labels"
import type { Cancellation, RefundInput, Subscription } from "@/features/subscriptions/types/subscription.types"
import { refundableAmount, refundSchema } from "@/features/subscriptions/validation/subscription.schema"
import { ConfirmDialog } from "@/shared/components/confirm-dialog/ConfirmDialog"
import { FormDialog } from "@/shared/components/form-dialog/FormDialog"
import { NumberField } from "@/shared/components/form-fields/NumberField"
import { TextareaField } from "@/shared/components/form-fields/TextareaField"
import { ApiError, toApiError } from "@/shared/lib/api/api-error"
import { formatAmount } from "@/shared/lib/format/number"
import { queryKeys } from "@/shared/lib/query/query-keys"

function RefundForm({ subscription, approve, run, onClose }: {
  subscription: Subscription
  approve?: boolean
  run: (data: RefundInput) => Promise<unknown>
  onClose: () => void
}) {
  const client = useQueryClient()
  const [values, setValues] = useState({ amount: "", reason: "" })
  const [errors, setErrors] = useState<Partial<Record<keyof RefundInput, string[]>>>({})
  const [uncertain, setUncertain] = useState(false)
  const balance = refundableAmount(subscription)
  const title = approve ? L.cancellation.approve : L.refund.add

  async function submit() {
    const parsed = refundSchema.safeParse(values)
    if (!parsed.success) {
      setErrors(z.flattenError(parsed.error).fieldErrors)
      return false
    }
    if (balance !== undefined && parsed.data.amount > balance) {
      setErrors({ amount: [L.refund.invalidAmount] })
      return false
    }
    setErrors({})
    try {
      await run(parsed.data)
    } catch (error) {
      const { kind } = toApiError(error)
      if (kind === "network" || kind === "timeout" || kind === "server") {
        setUncertain(true)
        void client.invalidateQueries({ queryKey: queryKeys.subscriptions.detail(subscription.id) })
        if (approve) void client.invalidateQueries({ queryKey: queryKeys.subscriptions.cancellations() })
        throw new ApiError(kind, { message: L.refund.uncertain })
      }
      throw error
    }
  }

  return (
    <FormDialog title={title} description={approve ? L.cancellation.approveNote : L.refund.note}
      submitLabel={title} onClose={onClose} onSubmit={submit} submitDisabled={uncertain || balance === 0}>
      <NumberField label={L.refund.amount} apiField="amount" required min={0.01} max={balance} step="0.01" value={values.amount}
        description={balance === undefined ? undefined : `${L.refund.balance} ${formatAmount(balance)}`}
        error={errors.amount?.[0]} onChange={(event) => {
          setValues((current) => ({ ...current, amount: event.target.value }))
          setErrors((current) => ({ ...current, amount: undefined }))
        }} />
      <TextareaField label={L.refund.reason} apiField="reason" required value={values.reason} error={errors.reason?.[0]}
        onChange={(event) => {
          setValues((current) => ({ ...current, reason: event.target.value }))
          setErrors((current) => ({ ...current, reason: undefined }))
        }} />
    </FormDialog>
  )
}

export function SubscriptionRefundDialog({ subscription, onClose }: { subscription: Subscription; onClose: () => void }) {
  const action = useRecordRefund(subscription.id)
  return <RefundForm subscription={subscription} run={action.run} onClose={onClose} />
}

export function CancellationReviewDialog({ subscription, request, approve, onClose }: {
  subscription: Subscription; request: Cancellation; approve: boolean; onClose: () => void
}) {
  const action = useReviewCancellation(subscription.id, request.id, approve)
  if (approve) return <RefundForm subscription={subscription} approve run={action.run} onClose={onClose} />

  return (
    <ConfirmDialog open onOpenChange={(open) => !open && onClose()} title={L.cancellation.reject}
      description={L.cancellation.rejectNote}
      confirmLabel={L.cancellation.reject} destructive onConfirm={async () => { await action.run() }} />
  )
}
