import { RepeatIcon } from "lucide-react"
import { useMemo } from "react"
import { Link, useLocation } from "react-router-dom"

import { subscriptionDetailsPath } from "@/app/router/paths"
import { Button } from "@/components/ui/button"
import { CustomerFilter } from "@/features/subscriptions/components/CustomerFilter"
import { parseSubscriptionStatus, usePlanGrandmas, usePlanOptions, useSubscriptionList } from "@/features/subscriptions/hooks/useSubscriptions"
import { planTypes, subscriptionLabels as L, subscriptionStatuses } from "@/features/subscriptions/labels"
import type { Subscription } from "@/features/subscriptions/types/subscription.types"
import { DataTable } from "@/shared/components/data-table/DataTable"
import { DataTableFilterSelect } from "@/shared/components/data-table/DataTableFilterSelect"
import { createDataTableColumnHelper } from "@/shared/components/data-table/data-table-features"
import { ErrorState } from "@/shared/components/error-state/ErrorState"
import { StatusBadge } from "@/shared/components/status-badge/StatusBadge"
import { formatDate } from "@/shared/lib/format/date"
import { formatAmount } from "@/shared/lib/format/number"
import { parseId } from "@/shared/lib/url/param-parsers"

const column = createDataTableColumnHelper<Subscription>()
const statuses = Object.entries(subscriptionStatuses).map(([value, { label }]) => ({ value, label }))

export function CustomerSubscriptionsPage() {
  const list = useSubscriptionList()
  const { search } = useLocation()
  const plans = usePlanOptions()
  const grandmas = usePlanGrandmas()
  const lookupErrors = [plans, grandmas].filter((query) => query.error)

  const columns = useMemo(() => column.columns([
    column.accessor("id", {
      header: L.record.id,
      cell: ({ getValue }) => (
        <Link to={{ pathname: subscriptionDetailsPath(getValue()), search }}
          className="font-semibold text-primary underline-offset-4 hover:underline">
          <bdi>#{getValue()}</bdi>
        </Link>
      ),
    }),
    column.accessor("customer_id", { header: L.customer.id, cell: ({ getValue }) => <bdi>#{getValue()}</bdi> }),
    column.accessor((record) => record.plan.name, { id: "plan", header: L.plan.name }),
    column.accessor((record) => record.plan.plan_type, { id: "type", header: L.plan.type, cell: ({ getValue }) => planTypes[getValue()] }),
    column.accessor("start_date", { header: L.record.start, cell: ({ getValue }) => formatDate(getValue()) }),
    column.accessor("end_date", { header: L.record.end, cell: ({ getValue }) => formatDate(getValue()) }),
    column.accessor("total_price", { header: L.record.total, cell: ({ getValue }) => formatAmount(getValue()) }),
    column.accessor("status", { header: L.status, cell: ({ getValue }) => <StatusBadge {...subscriptionStatuses[getValue()]} /> }),
    column.display({
      id: "actions",
      header: () => <span className="sr-only">{L.actions}</span>,
      cell: ({ row }) => (
        <Button asChild size="sm" variant="ghost">
          <Link to={{ pathname: subscriptionDetailsPath(row.original.id), search }}>{L.view}</Link>
        </Button>
      ),
    }),
  ]), [search])

  return (
    <>
      <CustomerFilter id={list.query.customer_id} onChange={(id) => list.updateFilters({ customer_id: id })} />
      {lookupErrors.length > 0 && (
        <ErrorState title={L.lookupError} description={lookupErrors[0]?.error?.message}
          onRetry={() => lookupErrors.forEach((query) => query.refetch())}
          isRetrying={lookupErrors.some((query) => query.isRetrying)} />
      )}
      <DataTable columns={columns} data={list.data?.data ?? []} getRowId={(row) => row.id}
        isLoading={list.isLoading} isFetching={list.isFetching} error={list.error} onRetry={list.refetch}
        isRetrying={list.isRetrying} pagination={list.pagination} emptyIcon={RepeatIcon}
        emptyTitle={list.hasFilters ? L.noMatches : L.record.empty}
        filters={
          <>
            <DataTableFilterSelect label={L.status} value={list.query.status} allLabel={L.all} options={statuses}
              onChange={(value) => list.updateFilters({ status: value ? parseSubscriptionStatus(value) : undefined })} />
            <DataTableFilterSelect label={L.plan.name} value={list.query.plan_id} allLabel={L.all}
              options={(plans.data ?? []).map(({ id, name }) => ({ value: id, label: name }))}
              onChange={(value) => list.updateFilters({ plan_id: value ? parseId(value) : undefined })} />
            <DataTableFilterSelect label={L.plan.grandma} value={list.query.grandma_id} allLabel={L.all}
              options={(grandmas.data ?? []).map(({ id, name }) => ({ value: id, label: name }))}
              onChange={(value) => list.updateFilters({ grandma_id: value ? parseId(value) : undefined })} />
            {list.hasFilters && <Button variant="ghost" size="sm" onClick={list.resetFilters}>{L.reset}</Button>}
          </>
        }
      />
    </>
  )
}
