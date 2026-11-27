/**
 * @component EntityFormDialog
 * @feature delivery-shipping
 * @purpose Add / edit dialog for a zone, country or company (name, fee when applicable, active).
 * @props open, onOpenChange, entity (null = create), hasFee, labels, onSubmit(input).
 * @rules - Validates locally (Zod) then calls onSubmit (feature API through the section).
 *        - Closes only after the Backend succeeds; shows the API error otherwise.
 *        - Form state is re-initialised per opened entity (keyed inner form, no effects).
 * @uses Dialog, TextField, NumberField, SwitchField, Button, Spinner
 * @used-by ManagedListSection
 */
import { useState, type FormEvent } from "react"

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
import { deliveryShippingLabels, type ManagedEntityLabels } from "@/features/delivery-shipping/labels"
import type { ManagedEntity, ManagedEntityInput } from "@/features/delivery-shipping/types/managed-entity.types"
import {
  validateEntityForm,
  type EntityFormErrors,
  type EntityFormValues,
} from "@/features/delivery-shipping/validation/managed-entity.schema"
import { NumberField } from "@/shared/components/form-fields/NumberField"
import { SwitchField } from "@/shared/components/form-fields/SwitchField"
import { TextField } from "@/shared/components/form-fields/TextField"
import { toApiError } from "@/shared/lib/api/api-error"

const c = deliveryShippingLabels.common

type EntityFormDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  entity: ManagedEntity | null
  hasFee: boolean
  labels: ManagedEntityLabels
  onSubmit: (input: ManagedEntityInput) => Promise<void>
}

export function EntityFormDialog({ open, onOpenChange, entity, hasFee, labels, onSubmit }: EntityFormDialogProps) {
  const [isPending, setIsPending] = useState(false)

  return (
    <Dialog open={open} onOpenChange={(next) => !isPending && onOpenChange(next)}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{entity ? labels.editTitle : labels.addTitle}</DialogTitle>
          <DialogDescription>{labels.description}</DialogDescription>
        </DialogHeader>
        {open && (
          <EntityForm
            key={entity?.id ?? "new"}
            entity={entity}
            hasFee={hasFee}
            labels={labels}
            isPending={isPending}
            setIsPending={setIsPending}
            onCancel={() => onOpenChange(false)}
            onSubmit={onSubmit}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}

function EntityForm({
  entity,
  hasFee,
  labels,
  isPending,
  setIsPending,
  onCancel,
  onSubmit,
}: {
  entity: ManagedEntity | null
  hasFee: boolean
  labels: ManagedEntityLabels
  isPending: boolean
  setIsPending: (pending: boolean) => void
  onCancel: () => void
  onSubmit: (input: ManagedEntityInput) => Promise<void>
}) {
  const [values, setValues] = useState<EntityFormValues>({
    name: entity?.name ?? "",
    fee: entity?.fee !== undefined ? String(entity.fee) : "",
    active: entity?.active ?? true,
  })
  const [errors, setErrors] = useState<EntityFormErrors>({})
  const [submitError, setSubmitError] = useState<string | null>(null)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const { data, errors: nextErrors } = validateEntityForm(values, hasFee)
    setErrors(nextErrors)
    if (!data) return
    setSubmitError(null)
    setIsPending(true)
    try {
      await onSubmit(data)
    } catch (error) {
      setSubmitError(toApiError(error).message)
    } finally {
      setIsPending(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <TextField
        label={labels.nameLabel}
        required
        value={values.name}
        error={errors.name}
        disabled={isPending}
        onChange={(event) => setValues((v) => ({ ...v, name: event.target.value }))}
      />
      {hasFee && (
        <NumberField
          label={c.fee}
          required
          min={0}
          step="0.01"
          description={c.feeHint}
          value={values.fee}
          error={errors.fee}
          disabled={isPending}
          onChange={(event) => setValues((v) => ({ ...v, fee: event.target.value }))}
        />
      )}
      <SwitchField
        label={c.activeField}
        checked={values.active}
        disabled={isPending}
        onCheckedChange={(active) => setValues((v) => ({ ...v, active }))}
      />
      {submitError && (
        <p role="alert" className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {submitError}
        </p>
      )}
      <DialogFooter>
        <Button type="button" variant="outline" disabled={isPending} onClick={onCancel}>
          {c.cancel}
        </Button>
        <Button type="submit" disabled={isPending}>
          {isPending && <Spinner />}
          {c.save}
        </Button>
      </DialogFooter>
    </form>
  )
}
