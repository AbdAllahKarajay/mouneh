/**
 * @page ActivityLogPage
 * @feature admins/activity-log
 * @purpose Read-only admin activity log (concept §25): time, admin, action, affected entity;
 *          filters by admin and date range; server-side paging.
 * @data activityLogApi (GET /super-admin/activity-logs) through useApiQuery; admin names from
 *       useAdminOptions (the log returns only user_id — §12 Q21).
 * @rules Read-only: no create / edit / delete, no local or fake records. Super Admin only.
 * @uses DataTable, DataTableFilterSelect, Input, Button
 * @used-by part-b-routes.tsx (/admin/activity-log)
 * @spec concept.md §25 · swagger GET /super-admin/activity-logs
 */
import { FilterXIcon, HistoryIcon, SearchXIcon } from "lucide-react"
import { useCallback, useMemo, useState } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  activityLogApi,
  activityLogLabels as L,
  entityTypeLabel,
  type ActivityLogEntry,
  type ActivityLogQuery,
} from "@/features/admins/activity-log/activity-log"
import { useAdminOptions } from "@/features/admins/hooks/useAdmins"
import { DataTable } from "@/shared/components/data-table/DataTable"
import { DataTableFilterSelect } from "@/shared/components/data-table/DataTableFilterSelect"
import { createDataTableColumnHelper } from "@/shared/components/data-table/data-table-features"
import { useApiQuery } from "@/shared/hooks/useApiQuery"
import { formatDateTime } from "@/shared/lib/format/date"

const c = L.columns
const col = createDataTableColumnHelper<ActivityLogEntry>()
const PAGE_SIZE = 20

export function ActivityLogPage() {
  const [page, setPage] = useState(1)
  const [userId, setUserId] = useState<string | undefined>()
  const [dateFrom, setDateFrom] = useState("")
  const [dateTo, setDateTo] = useState("")
  const admins = useAdminOptions()

  const query: ActivityLogQuery = {
    page,
    limit: PAGE_SIZE,
    ...(userId ? { user_id: userId } : {}),
    ...(dateFrom ? { date_from: dateFrom } : {}),
    ...(dateTo ? { date_to: dateTo } : {}),
  }
  const key = JSON.stringify(query)
  const fetcher = useCallback((signal: AbortSignal) => activityLogApi.list(JSON.parse(key) as ActivityLogQuery, signal), [key])
  const { data, error, isLoading, isRetrying, refetch } = useApiQuery(`activity:${key}`, fetcher, { keepPreviousData: true })
  const hasFilters = Boolean(userId || dateFrom || dateTo)

  const adminNames = useMemo(() => new Map((admins.data?.data ?? []).map((a) => [a.id, a.name])), [admins.data])
  const adminOptions = (admins.data?.data ?? []).map((a) => ({ value: a.id, label: a.name }))

  const columns = useMemo(
    () =>
      col.columns([
        col.accessor("occurred_at", {
          header: c.time,
          enableSorting: false,
          cell: ({ getValue }) => <span className="whitespace-nowrap">{formatDateTime(getValue())}</span>,
        }),
        col.accessor("user_id", {
          header: c.actor,
          enableSorting: false,
          cell: ({ getValue }) => adminNames.get(getValue()) ?? L.unknownAdmin(getValue()),
        }),
        col.accessor("action", { header: c.action, enableSorting: false }),
        col.display({
          id: "entity",
          header: c.entity,
          cell: ({ row }) => {
            const type = entityTypeLabel(row.original.entity_type)
            if (!type) return "—"
            return row.original.entity_id ? `${type} #${row.original.entity_id}` : type
          },
        }),
      ]),
    [adminNames]
  )

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 md:p-6">
      <DataTable
        columns={columns}
        data={data?.data ?? []}
        getRowId={(entry) => entry.id}
        isLoading={isLoading && !data}
        error={error ? { description: error.message } : null}
        onRetry={refetch}
        isRetrying={isRetrying}
        emptyIcon={hasFilters ? SearchXIcon : HistoryIcon}
        emptyTitle={hasFilters ? L.emptyFiltered : L.empty}
        filters={
          <>
            <DataTableFilterSelect
              label={L.admin}
              value={userId}
              options={adminOptions}
              allLabel={L.all}
              className="w-full sm:w-48"
              onChange={(value) => {
                setUserId(value)
                setPage(1)
              }}
            />
            <div className="flex items-center gap-2">
              <Input
                type="date"
                aria-label={L.dateFrom}
                title={L.dateFrom}
                className="h-8 w-full sm:w-38"
                value={dateFrom}
                max={dateTo || undefined}
                onChange={(e) => {
                  setDateFrom(e.target.value)
                  setPage(1)
                }}
              />
              <span className="text-muted-foreground">–</span>
              <Input
                type="date"
                aria-label={L.dateTo}
                title={L.dateTo}
                className="h-8 w-full sm:w-38"
                value={dateTo}
                min={dateFrom || undefined}
                onChange={(e) => {
                  setDateTo(e.target.value)
                  setPage(1)
                }}
              />
            </div>
            {hasFilters && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setUserId(undefined)
                  setDateFrom("")
                  setDateTo("")
                  setPage(1)
                }}
              >
                <FilterXIcon />
                {L.reset}
              </Button>
            )}
          </>
        }
        pagination={
          data && data.meta.total > PAGE_SIZE
            ? { page: data.meta.page, pageSize: data.meta.limit, total: data.meta.total, onPageChange: setPage }
            : undefined
        }
      />
      <p className="text-xs text-muted-foreground">{L.readOnly}</p>
    </div>
  )
}
