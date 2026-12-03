import { useState, type FormEvent } from "react"

import { PERMISSIONS } from "@/app/config/permissions-config"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { duesLabels as L } from "@/features/reports/labels"
import type { GrandmaDuesFilters as Filters, ReportRange } from "@/features/reports/types/grandma-dues.types"
import { validateReportRange } from "@/features/reports/validation/report-range"
import { DateField } from "@/shared/components/form-fields/DateField"
import { SelectField } from "@/shared/components/form-fields/SelectField"
import { usePermission } from "@/shared/hooks/usePermission"
import { sharedLabels } from "@/shared/labels"
import { useGrandmaOptions, usePublicGrandmaOptions } from "@/shared/lib/reference/reference-data"
import { parseId } from "@/shared/lib/url/param-parsers"

const all = "__all__"
type Fields = ReportRange & Pick<Filters, "grandma_id">

export function GrandmaDuesFilters({ applied, initialRange, onApply, onReset }: {
  applied: Fields
  initialRange: ReportRange
  onApply: (filters: Fields) => void
  onReset: () => void
}) {
  const { can } = usePermission()
  const canReadAdminGrandmas = can(PERMISSIONS.grandmasView)
  const adminGrandmas = useGrandmaOptions(canReadAdminGrandmas, true)
  const publicGrandmas = usePublicGrandmaOptions(!canReadAdminGrandmas)
  const grandmas = canReadAdminGrandmas ? adminGrandmas : publicGrandmas
  const [fields, setFields] = useState(applied)
  const [errors, setErrors] = useState(() => validateReportRange(applied))
  const options = (grandmas.data ?? []).map(({ id, name }) => ({ value: id, label: name }))
  if (fields.grandma_id && !options.some(({ value }) => value === fields.grandma_id)) {
    options.push({ value: fields.grandma_id, label: `#${fields.grandma_id}` })
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const invalid = validateReportRange(fields)
    setErrors(invalid)
    if (!invalid) onApply(fields)
  }

  function changeDates(patch: Partial<ReportRange>) {
    setFields((current) => ({ ...current, ...patch }))
    setErrors(null)
  }

  return (
    <Card>
      <CardHeader><CardTitle>{L.filters}</CardTitle></CardHeader>
      <CardContent className="space-y-3">
        <form className="grid gap-4 sm:grid-cols-2 xl:grid-cols-[minmax(10rem,1fr)_minmax(10rem,1fr)_minmax(12rem,1.4fr)_auto]"
          noValidate onSubmit={submit}>
          <DateField required label={L.from} value={fields.date_from} max={fields.date_to || undefined}
            error={errors?.date_from} className="w-full"
            onChange={(event) => changeDates({ date_from: event.target.value })} />
          <DateField required label={L.to} value={fields.date_to} min={fields.date_from || undefined}
            error={errors?.date_to} className="w-full"
            onChange={(event) => changeDates({ date_to: event.target.value })} />
          <SelectField label={L.grandma} value={fields.grandma_id ?? all} disabled={grandmas.isLoading && !fields.grandma_id}
            options={[{ value: all, label: L.allGrandmas }, ...options]}
            onValueChange={(value) => setFields((current) => ({ ...current, grandma_id: parseId(value) }))} />
          <div className="flex flex-wrap items-end gap-2 self-end">
            <Button type="submit">{L.apply}</Button>
            <Button type="button" variant="outline" onClick={() => {
              setFields(initialRange)
              setErrors(null)
              onReset()
            }}>{L.reset}</Button>
          </div>
        </form>
        {grandmas.error && (
          <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground" role="alert">
            <span>{L.lookupFailed} {grandmas.error.message}</span>
            <Button variant="link" size="sm" disabled={grandmas.isRetrying} onClick={grandmas.refetch}>{sharedLabels.states.retry}</Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
