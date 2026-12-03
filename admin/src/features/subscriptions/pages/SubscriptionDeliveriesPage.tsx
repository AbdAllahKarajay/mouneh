import { useState, type FormEvent } from "react"

import { Button } from "@/components/ui/button"
import { DeliveryTable } from "@/features/subscriptions/components/DeliveryTable"
import { parseDeliveryStatus, useDeliveryList } from "@/features/subscriptions/hooks/useSubscriptions"
import { deliveryStatuses, subscriptionLabels as L } from "@/features/subscriptions/labels"
import type { DeliveryFilters } from "@/features/subscriptions/types/subscription.types"
import { DataTableFilterSelect } from "@/shared/components/data-table/DataTableFilterSelect"
import { DateField } from "@/shared/components/form-fields/DateField"
import { TextField } from "@/shared/components/form-fields/TextField"
import { parseDate, parseId } from "@/shared/lib/url/param-parsers"

const statusOptions = Object.entries(deliveryStatuses).map(([value, { label }]) => ({ value, label }))

function DeliveryFiltersForm({ filters, onApply, reset }: {
  filters: DeliveryFilters; onApply: (filters: DeliveryFilters) => void; reset?: () => void
}) {
  const [id, setId] = useState(filters.subscription_id ?? "")
  const [from, setFrom] = useState(filters.date_from ?? "")
  const [to, setTo] = useState(filters.date_to ?? "")
  const [error, setError] = useState<{ id?: string; dates?: string }>({})

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const subscriptionId = parseId(id.trim())
    const dateFrom = parseDate(from)
    const dateTo = parseDate(to)
    const invalidId = id.trim() && !subscriptionId
    const invalidDates = (from && !dateFrom) || (to && !dateTo) || (dateFrom && dateTo && dateFrom > dateTo)
    setError({ id: invalidId ? L.invalidId : undefined, dates: invalidDates ? L.invalidDateRange : undefined })
    if (invalidId || invalidDates) return
    onApply({ subscription_id: subscriptionId, date_from: dateFrom, date_to: dateTo })
  }

  return (
    <form onSubmit={submit} className="flex flex-wrap items-end gap-3" noValidate>
      <TextField label={L.delivery.subscriptionId} dir="ltr" inputMode="numeric" value={id} error={error.id}
        onChange={(event) => {
          setId(event.target.value)
          setError((current) => ({ ...current, id: undefined }))
        }} />
      <DateField label={L.delivery.from} value={from} max={to || undefined} onChange={(event) => {
        setFrom(event.target.value)
        setError((current) => ({ ...current, dates: undefined }))
      }} />
      <DateField label={L.delivery.to} value={to} min={from || undefined} error={error.dates} onChange={(event) => {
        setTo(event.target.value)
        setError((current) => ({ ...current, dates: undefined }))
      }} />
      <Button type="submit" variant="outline">{L.delivery.apply}</Button>
      {reset && <Button type="button" variant="ghost" onClick={reset}>{L.reset}</Button>}
    </form>
  )
}

export function SubscriptionDeliveriesPage() {
  const list = useDeliveryList()
  const { subscription_id, date_from, date_to } = list.query
  return (
    <>
      <DeliveryFiltersForm
        key={`${subscription_id ?? ""}:${date_from ?? ""}:${date_to ?? ""}`}
        filters={list.query} onApply={list.updateFilters} reset={list.hasFilters ? list.resetFilters : undefined}
      />
      <DeliveryTable
        data={list.data?.data ?? []} isLoading={list.isLoading} isFetching={list.isFetching} error={list.error}
        onRetry={list.refetch} isRetrying={list.isRetrying} pagination={list.pagination}
        emptyTitle={list.hasFilters ? L.noMatches : L.delivery.empty}
        filters={
          <DataTableFilterSelect label={L.status} value={list.query.status} allLabel={L.all} options={statusOptions}
            onChange={(value) => list.updateFilters({ status: value ? parseDeliveryStatus(value) : undefined })} />
        }
      />
    </>
  )
}
