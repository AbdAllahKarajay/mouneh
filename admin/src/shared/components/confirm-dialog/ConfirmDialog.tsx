/**
 * @component ConfirmDialog
 * @feature shared
 * @purpose Confirmation dialog for sensitive operations, with optional reason input.
 * @props open/onOpenChange (controlled), title, description, confirmLabel, cancelLabel,
 *        destructive, reason ({ label?, placeholder?, required? }), onConfirm(reason).
 * @data onConfirm is the caller's mutation (feature hook → API service). It may return a Promise.
 * @rules - Shows a pending state while onConfirm runs and cannot be dismissed meanwhile.
 *        - Closes only after onConfirm resolves; on rejection shows the error and stays open.
 *        - 422 on `reason` is shown under the reason box. Double confirm is blocked.
 *        - Never assumes success and never performs the operation itself.
 * @uses AlertDialog, Field, Textarea, Spinner
 * @used-by feature actions (e.g. order reject / cancel)
 */
import { useId, useRef, useState, type ReactNode } from "react"

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Spinner } from "@/components/ui/spinner"
import { Textarea } from "@/components/ui/textarea"
import { sharedLabels } from "@/shared/labels"
import { toApiError } from "@/shared/lib/api/api-error"

type ConfirmDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: ReactNode
  confirmLabel?: string
  cancelLabel?: string
  destructive?: boolean
  reason?: {
    label?: string
    placeholder?: string
    required?: boolean
  }
  onConfirm: (reason?: string) => void | Promise<void>
}

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = sharedLabels.confirm.confirm,
  cancelLabel = sharedLabels.confirm.cancel,
  destructive = false,
  reason,
  onConfirm,
}: ConfirmDialogProps) {
  const reasonId = useId()
  const [reasonText, setReasonText] = useState("")
  const [reasonError, setReasonError] = useState<string | null>(null)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [isPending, setIsPending] = useState(false)
  const submitting = useRef(false)

  function reset() {
    setReasonText("")
    setReasonError(null)
    setSubmitError(null)
  }

  function handleOpenChange(next: boolean) {
    if (isPending) return
    if (!next) reset()
    onOpenChange(next)
  }

  async function handleConfirm() {
    const trimmed = reasonText.trim()
    if (reason?.required && !trimmed) {
      setReasonError(sharedLabels.confirm.reasonRequired)
      return
    }
    if (submitting.current) return
    submitting.current = true
    setReasonError(null)
    setSubmitError(null)
    setIsPending(true)
    try {
      await onConfirm(reason ? trimmed : undefined)
      setIsPending(false)
      reset()
      onOpenChange(false)
    } catch (error) {
      setIsPending(false)
      const apiError = toApiError(error)
      setReasonError(apiError.fieldErrors.reason ?? null)
      setSubmitError(apiError.message)
    } finally {
      submitting.current = false
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={handleOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          {description && <AlertDialogDescription>{description}</AlertDialogDescription>}
        </AlertDialogHeader>

        {reason && (
          <Field data-invalid={reasonError ? true : undefined}>
            <FieldLabel htmlFor={reasonId}>
              {reason.label ?? sharedLabels.confirm.reasonLabel}
              {reason.required && <span className="text-destructive">*</span>}
            </FieldLabel>
            <Textarea
              id={reasonId}
              value={reasonText}
              placeholder={reason.placeholder}
              disabled={isPending}
              aria-invalid={reasonError ? true : undefined}
              onChange={(event) => setReasonText(event.target.value)}
            />
            {reasonError && <FieldError>{reasonError}</FieldError>}
          </Field>
        )}

        {submitError && (
          <p role="alert" className="text-sm text-destructive">
            {submitError}
          </p>
        )}

        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>{cancelLabel}</AlertDialogCancel>
          <Button
            variant={destructive ? "destructive" : "default"}
            disabled={isPending}
            onClick={handleConfirm}
          >
            {isPending && <Spinner />}
            {confirmLabel}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
