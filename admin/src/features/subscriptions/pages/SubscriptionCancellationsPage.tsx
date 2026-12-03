import { Button } from "@/components/ui/button"
import { CancellationTable } from "@/features/subscriptions/components/CancellationTable"
import { parseCancellationStatus, useCancellationList } from "@/features/subscriptions/hooks/useSubscriptions"
import { cancellationStatuses, subscriptionLabels as L } from "@/features/subscriptions/labels"
import { DataTableFilterSelect } from "@/shared/components/data-table/DataTableFilterSelect"

const statuses = Object.entries(cancellationStatuses).map(([value, { label }]) => ({ value, label }))

export function SubscriptionCancellationsPage() {
  const list = useCancellationList()
  return (
    <CancellationTable
      data={list.data?.data ?? []} isLoading={list.isLoading} isFetching={list.isFetching} error={list.error}
      onRetry={list.refetch} isRetrying={list.isRetrying} pagination={list.pagination}
      emptyTitle={list.hasFilters ? L.noMatches : L.cancellation.empty}
      filters={
        <>
          <DataTableFilterSelect label={L.status} value={list.query.status} allLabel={L.all} options={statuses}
            onChange={(value) => list.updateFilters({ status: value ? parseCancellationStatus(value) : undefined })} />
          {list.hasFilters && <Button variant="ghost" size="sm" onClick={list.resetFilters}>{L.reset}</Button>}
        </>
      }
    />
  )
}
