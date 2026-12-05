/**
 * @page ActivityLogPage
 * @feature admins/activity-log
 * @purpose Read-only admin activity log (concept §25): time, admin, action, affected entity;
 *          filters by admin and date range; server-side paging.
 * @data useActivityLog (URL state, GET /super-admin/activity-logs, admin names).
 * @rules Read-only: no create / edit / delete, no local or fake records. Super Admin only.
 * @look The action shows an Arabic verb chip (إضافة / تعديل / حذف) beside the raw action code.
 * @uses DataTable, DataTableFilterSelect, Input, Button, Badge
 * @used-by part-b-routes.tsx (/admin/activity-log)
 * @spec concept.md §25 · swagger GET /super-admin/activity-logs
 */
import { FilterXIcon, HistoryIcon, SearchXIcon } from "lucide-react"
import { useMemo } from "react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { actionVerb, activityLogLabels as L, entityTypeLabel, type ActivityLogEntry } from "@/features/admins/activity-log/activity-log"
import { useActivityLog } from "@/features/admins/activity-log/useActivityLog"
import { DataTable } from "@/shared/components/data-table/DataTable"
import { DataTableFilterSelect } from "@/shared/components/data-table/DataTableFilterSelect"
import { createDataTableColumnHelper } from "@/shared/components/data-table/data-table-features"
import { useAuth } from "@/shared/hooks/useAuth"
import { PAGE_SIZES } from "@/shared/hooks/useListParams"
import { formatDateTime } from "@/shared/lib/format/date"
import { cn } from "@/lib/utils"

const c = L.columns
const col = createDataTableColumnHelper<ActivityLogEntry>()

export function ActivityLogPage() {
  const { query, updateFilters, setPage, setLimit, resetFilters, hasFilters, list, admins } = useActivityLog()
  const { data, error, isLoading, isFetching, isRetrying, refetch } = list

  const { user } = useAuth()
  // The admins list has no super admins, so the signed-in one is added from the session.
  const people = useMemo(() => {
    const list = (admins.data?.data ?? []).map((a) => ({ id: a.id, name: a.name }))
    return user && !list.some((a) => a.id === user.id) ? [{ id: user.id, name: user.name }, ...list] : list
  }, [admins.data, user])
  const adminNames = useMemo(() => new Map(people.map((a) => [a.id, a.name])), [people])
  const adminOptions = people.map((a) => ({ value: a.id, label: a.name }))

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
        col.accessor("action", {
          header: c.action,
          enableSorting: false,
          cell: ({ getValue }) => {
            const verb = actionVerb(getValue())
            return (
              <span className="flex flex-wrap items-center gap-2">
                {verb && (
                  <Badge
                    variant="outline"
                    className={cn(
                      verb.tone === "add" && "border-success/40 text-success",
                      verb.tone === "remove" && "border-destructive/40 text-destructive"
                    )}
                  >
                    {verb.label}
                  </Badge>
                )}
                <code dir="ltr" className="text-xs text-muted-foreground">
                  {getValue()}
                </code>
              </span>
            )
          },
        }),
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
        isLoading={isLoading}
        isFetching={isFetching}
        error={error}
        onRetry={refetch}
        isRetrying={isRetrying}
        emptyIcon={hasFilters ? SearchXIcon : HistoryIcon}
        emptyTitle={hasFilters ? L.emptyFiltered : L.empty}
        filters={
          <>
            <DataTableFilterSelect
              label={L.admin}
              value={query.user_id}
              options={adminOptions}
              allLabel={L.all}
              className="w-full sm:w-48"
              onChange={(value) => updateFilters({ user_id: value })}
            />
            <div className="flex items-center gap-2">
              <Input
                type="date"
                aria-label={L.dateFrom}
                title={L.dateFrom}
                className="h-8 w-full sm:w-38"
                value={query.date_from ?? ""}
                max={query.date_to}
                onChange={(e) => updateFilters({ date_from: e.target.value || undefined })}
              />
              <span className="text-muted-foreground">–</span>
              <Input
                type="date"
                aria-label={L.dateTo}
                title={L.dateTo}
                className="h-8 w-full sm:w-38"
                value={query.date_to ?? ""}
                min={query.date_from}
                onChange={(e) => updateFilters({ date_to: e.target.value || undefined })}
              />
            </div>
            {hasFilters && (
              <Button
                variant="ghost"
                size="sm"
                onClick={resetFilters}
              >
                <FilterXIcon />
                {L.reset}
              </Button>
            )}
          </>
        }
        pagination={
          data
            ? {
                page: query.page,
                pageSize: query.limit,
                total: data.meta.total,
                onPageChange: setPage,
                onPageSizeChange: setLimit,
                pageSizeOptions: PAGE_SIZES,
              }
            : undefined
        }
      />
      <p className="text-xs text-muted-foreground">{L.readOnly}</p>
    </div>
  )
}
