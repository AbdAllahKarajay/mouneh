/**
 * @page ActivityLogPage
 * @feature super-admin/activity-log
 * @purpose ADM-36: read-only list of admin activities with search, date range, pagination and
 *          a details dialog.
 * @data activityLogApi (PROPOSED) through useApiQuery; filters are server-side.
 * @rules Read-only: no create / edit / delete, no local or fake records.
 * @uses DataTable, DataTableRowActions, Dialog, DescriptionList, Input
 * @used-by part-b-routes.tsx (/admin/activity-log)
 * @spec concept.md §12 · IMPLEMENTATION_PLAN §12.6
 */
import { EyeIcon, FilterXIcon, HistoryIcon, SearchXIcon } from "lucide-react"
import { useCallback, useMemo, useState } from "react"

import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import {
  activityLogApi,
  activityLogLabels as L,
  type ActivityLogEntry,
  type ActivityLogQuery,
} from "@/features/super-admin/activity-log/activity-log"
import { DataTable } from "@/shared/components/data-table/DataTable"
import { DataTableRowActions } from "@/shared/components/data-table/DataTableRowActions"
import { createDataTableColumnHelper } from "@/shared/components/data-table/data-table-features"
import { DescriptionList } from "@/shared/components/description-list/DescriptionList"
import { useApiQuery } from "@/shared/hooks/useApiQuery"
import { useDebouncedValue } from "@/shared/hooks/useDebouncedValue"
import { displayValue, formatDateTime } from "@/shared/lib/format/date"

const c = L.columns
const col = createDataTableColumnHelper<ActivityLogEntry>()
const PAGE_SIZE = 20

function DetailsValue({ details }: { details: ActivityLogEntry["details"] }) {
  if (details === null || details === undefined || details === "") return <>—</>
  if (typeof details === "string") return <>{details}</>
  return (
    <dl className="grid gap-1 text-sm">
      {Object.entries(details).map(([key, value]) => (
        <div key={key} className="flex gap-2">
          <dt className="text-muted-foreground" dir="ltr">
            {key}:
          </dt>
          <dd className="break-all">{typeof value === "object" ? JSON.stringify(value) : String(value)}</dd>
        </div>
      ))}
    </dl>
  )
}

export function ActivityLogPage() {
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState("")
  const [dateFrom, setDateFrom] = useState("")
  const [dateTo, setDateTo] = useState("")
  const [selected, setSelected] = useState<ActivityLogEntry | null>(null)
  const debouncedSearch = useDebouncedValue(search.trim())

  const query: ActivityLogQuery = {
    page,
    limit: PAGE_SIZE,
    ...(debouncedSearch ? { search: debouncedSearch } : {}),
    ...(dateFrom ? { date_from: dateFrom } : {}),
    ...(dateTo ? { date_to: dateTo } : {}),
  }
  const key = JSON.stringify(query)
  const fetcher = useCallback(
    (signal: AbortSignal) => activityLogApi.list(JSON.parse(key) as ActivityLogQuery, signal),
    [key]
  )
  const { data, error, isLoading, isRetrying, refetch } = useApiQuery(`activity:${key}`, fetcher)
  const hasFilters = Boolean(debouncedSearch || dateFrom || dateTo)

  const columns = useMemo(
    () =>
      col.columns([
        col.accessor("created_at", {
          header: c.time,
          enableSorting: false,
          cell: ({ getValue }) => <span className="whitespace-nowrap">{formatDateTime(getValue())}</span>,
        }),
        col.accessor("actor_name", { header: c.actor, enableSorting: false }),
        col.accessor("action", { header: c.action, enableSorting: false }),
        col.accessor("module", { header: c.module, enableSorting: false }),
        col.accessor("target", {
          header: c.target,
          enableSorting: false,
          cell: ({ getValue }) => displayValue(getValue()),
        }),
        col.display({
          id: "actions",
          header: () => <span className="sr-only">{c.details}</span>,
          cell: ({ row }) => (
            <DataTableRowActions
              actions={[{ label: c.details, icon: EyeIcon, onSelect: () => setSelected(row.original) }]}
            />
          ),
        }),
      ]),
    []
  )

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 md:p-6">
      <DataTable
        columns={columns}
        data={data?.items ?? []}
        getRowId={(entry) => entry.id}
        isLoading={isLoading}
        error={error ? { description: error.message } : null}
        onRetry={refetch}
        isRetrying={isRetrying}
        emptyIcon={hasFilters ? SearchXIcon : HistoryIcon}
        emptyTitle={hasFilters ? L.emptyFiltered : L.empty}
        search={{
          value: search,
          onChange: (value) => {
            setSearch(value)
            setPage(1)
          },
          placeholder: L.searchPlaceholder,
        }}
        filters={
          <>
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
                  setSearch("")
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
          data
            ? { page: data.meta.page, pageSize: data.meta.limit, total: data.meta.total, onPageChange: setPage }
            : undefined
        }
      />
      <p className="text-xs text-muted-foreground">{L.readOnly}</p>

      {selected && (
        <Dialog open onOpenChange={(open) => !open && setSelected(null)}>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>{L.details.title}</DialogTitle>
            </DialogHeader>
            <DescriptionList
              items={[
                { label: c.time, value: formatDateTime(selected.created_at) },
                { label: c.actor, value: selected.actor_name },
                { label: c.action, value: selected.action },
                { label: c.module, value: selected.module },
                { label: c.target, value: displayValue(selected.target) },
                { label: L.details.extra, value: <DetailsValue details={selected.details} /> },
              ]}
            />
            <DialogFooter>
              <Button variant="outline" onClick={() => setSelected(null)}>
                {L.details.close}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}
