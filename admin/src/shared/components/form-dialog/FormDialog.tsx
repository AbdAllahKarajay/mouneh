/**
 * @component FormDialog
 * @feature shared
 * @purpose Dialog shell for create / edit forms: pending state, API error display, and
 *          closing only after a successful submit.
 * @props title, description, submitLabel, onClose, onSubmit, children (fields), wide.
 * @rules - Mounted by the caller only while open, so form state starts fresh every time.
 *        - `onSubmit` returns `false` to stay open (e.g. client validation failed);
 *          a thrown error is shown (ApiError message) and the dialog stays open.
 *        - 422: each field shows its own message (`apiField`); messages of other fields are listed.
 *        - Double submit is blocked (ref guard, then disabled controls).
 *        - Never assumes success.
 * @uses Dialog, Button, Spinner
 * @used-by AdminFormDialog, AssignRoleDialog, RoleFormDialog, ...
 */
import { useCallback, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Spinner } from "@/components/ui/spinner"
import { cn } from "@/lib/utils"
import { ServerErrorsContext } from "@/shared/components/form-fields/server-errors"
import { toApiError } from "@/shared/lib/api/api-error"
import { sharedLabels } from "@/shared/labels"

type FormDialogProps = {
  title: string
  description?: string
  submitLabel?: string
  onClose: () => void
  onSubmit: () => Promise<boolean | void> | boolean | void
  children: ReactNode
  submitDisabled?: boolean
  wide?: boolean
}

export function FormDialog({
  title,
  description,
  submitLabel = sharedLabels.form.save,
  onClose,
  onSubmit,
  children,
  submitDisabled,
  wide,
}: FormDialogProps) {
  const [isPending, setIsPending] = useState(false)
  const [error, setError] = useState<{ message: string; others: string[] } | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Readonly<Record<string, string>>>({})
  const submitting = useRef(false)
  const registered = useRef(new Map<string, number>())

  const register = useCallback((field: string) => {
    const counts = registered.current
    counts.set(field, (counts.get(field) ?? 0) + 1)
    return () => {
      const left = (counts.get(field) ?? 1) - 1
      if (left > 0) counts.set(field, left)
      else counts.delete(field)
    }
  }, [])
  const serverErrors = useMemo(() => ({ fieldErrors, register }), [fieldErrors, register])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting.current) return
    submitting.current = true
    setError(null)
    setFieldErrors({})
    setIsPending(true)
    try {
      const result = await onSubmit()
      setIsPending(false)
      if (result !== false) onClose()
    } catch (submitError) {
      setIsPending(false)
      const apiError = toApiError(submitError)
      setFieldErrors(apiError.fieldErrors)
      setError({
        message: apiError.message,
        others: Object.entries(apiError.fieldErrors)
          .filter(([field]) => !registered.current.has(field))
          .map(([, message]) => message),
      })
    } finally {
      submitting.current = false
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && !isPending && onClose()}>
      <DialogContent className={cn("max-h-[90svh] overflow-y-auto", wide ? "sm:max-w-2xl" : "sm:max-w-md")}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
          <fieldset disabled={isPending} className="flex flex-col gap-4">
            <ServerErrorsContext value={serverErrors}>{children}</ServerErrorsContext>
          </fieldset>
          {error && (
            <div role="alert" className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
              <p>{error.message}</p>
              {error.others.map((message) => (
                <p key={message}>{message}</p>
              ))}
            </div>
          )}
          <DialogFooter>
            <Button type="button" variant="outline" disabled={isPending} onClick={onClose}>
              {sharedLabels.form.cancel}
            </Button>
            <Button type="submit" disabled={isPending || submitDisabled}>
              {isPending && <Spinner />}
              {submitLabel}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
