/**
 * @component CategoryFormDialog, SeasonFormDialog
 * @feature taxonomy
 * @purpose Add / edit forms for a category (name 1–100, active / hidden, allows shipping) and a season
 *          (name 1–100, start date, end date ≥ start).
 * @props item (null = add), onClose.
 * @rules - Client checks mirror the Swagger limits only; uniqueness (409) and field errors (422)
 *          come from the Backend and are shown by FormDialog.
 *        - Season status is not editable (computed from the dates).
 * @uses FormDialog, TextField, SelectField, DateField, useSaveCategory, useSaveSeason
 * @used-by TaxonomyPage
 */
import { useState } from "react"

import { useSaveCategory, useSaveSeason } from "@/features/taxonomy/hooks/useTaxonomy"
import { categoryStatusLabels, taxonomyLabels } from "@/features/taxonomy/labels"
import type { Category, CategoryStatus, Season } from "@/features/taxonomy/types/taxonomy.types"
import { FormDialog } from "@/shared/components/form-dialog/FormDialog"
import { DateField } from "@/shared/components/form-fields/DateField"
import { SelectField } from "@/shared/components/form-fields/SelectField"
import { SwitchField } from "@/shared/components/form-fields/SwitchField"
import { TextField } from "@/shared/components/form-fields/TextField"

const C = taxonomyLabels.categories
const S = taxonomyLabels.seasons

const statusOptions = (Object.keys(categoryStatusLabels) as CategoryStatus[]).map((value) => ({
  value,
  label: categoryStatusLabels[value],
}))

type DialogProps<T> = { item: T | null; onClose: () => void }

export function CategoryFormDialog({ item, onClose }: DialogProps<Category>) {
  const save = useSaveCategory()
  const [name, setName] = useState(item?.name ?? "")
  const [status, setStatus] = useState<CategoryStatus>(item?.status ?? "active")
  const [allowsShipping, setAllowsShipping] = useState(item?.allows_shipping ?? false)
  const [error, setError] = useState<string>()

  return (
    <FormDialog
      title={item ? C.editTitle : C.addTitle}
      onClose={onClose}
      onSubmit={async () => {
        const trimmed = name.trim()
        if (!trimmed) {
          setError(C.nameRequired)
          return false
        }
        await save.run({ id: item?.id ?? null, body: { name: trimmed, status, allows_shipping: allowsShipping } })
      }}
    >
      <TextField
        label={C.name}
        apiField="name"
        required
        maxLength={100}
        value={name}
        error={error}
        onChange={(event) => {
          setName(event.target.value)
          setError(undefined)
        }}
      />
      <SelectField
        label={C.status}
        apiField="status"
        description={C.statusHint}
        required
        options={statusOptions}
        value={status}
        onValueChange={(value) => setStatus(value as CategoryStatus)}
      />
      <SwitchField
        label={C.allowsShipping}
        apiField="allows_shipping"
        description={C.allowsShippingHint}
        checked={allowsShipping}
        onCheckedChange={setAllowsShipping}
      />
    </FormDialog>
  )
}

export function SeasonFormDialog({ item, onClose }: DialogProps<Season>) {
  const save = useSaveSeason()
  const [name, setName] = useState(item?.name ?? "")
  const [start, setStart] = useState(item?.start_date ?? "")
  const [end, setEnd] = useState(item?.end_date ?? "")
  const [errors, setErrors] = useState<{ name?: string; start?: string; end?: string }>({})

  return (
    <FormDialog
      title={item ? S.editTitle : S.addTitle}
      description={S.statusHint}
      onClose={onClose}
      onSubmit={async () => {
        const trimmed = name.trim()
        const next = {
          name: trimmed ? undefined : S.nameRequired,
          start: start ? undefined : S.dateRequired,
          end: !end ? S.dateRequired : start && end < start ? S.endBeforeStart : undefined,
        }
        setErrors(next)
        if (next.name || next.start || next.end) return false
        await save.run({ id: item?.id ?? null, body: { name: trimmed, start_date: start, end_date: end } })
      }}
    >
      <TextField
        label={S.name}
        apiField="name"
        required
        maxLength={100}
        value={name}
        error={errors.name}
        onChange={(event) => setName(event.target.value)}
      />
      <DateField apiField="start_date" label={S.startDate} required value={start} error={errors.start} onChange={(event) => setStart(event.target.value)} />
      <DateField
        label={S.endDate}
        apiField="end_date"
        required
        value={end}
        min={start || undefined}
        error={errors.end}
        onChange={(event) => setEnd(event.target.value)}
      />
    </FormDialog>
  )
}
