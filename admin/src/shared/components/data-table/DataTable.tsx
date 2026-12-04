/**
 * @component DataTable
 * @feature shared
 * @purpose Generic, reusable table for every dashboard list (orders, zones, admins, ...).
 * @props columns, data, getRowId, isLoading, error/onRetry, empty texts,
 *        search / filters / actions (toolbar), pagination (server-side), sorting (server-side).
 * @data Rows are provided by the caller from a feature hook; this component fetches nothing.
 * @rules - No business logic (no order statuses, no transitions, no permissions).
 *        - Sorting and pagination are reported to the caller and applied by the Backend.
 *        - First load: skeleton. Later requests keep the rows and show a thin progress line.
 *        - States: loading → error → empty → rows. Narrow screens scroll inside the table.
 *        - Motion (useRowMotion): a whole new set of rows (page, filter, search, sort) fades in; with getRowId, rows
 *          that join a list that is still shown (an add, an action, a timeline entry) flash once. A refetch with
 *          the same rows changes nothing.
 * @uses TanStack Table v9, Table, DataTableToolbar, DataTablePagination,
 *       Skeleton, ErrorState, EmptyState
 * @used-by feature list pages
 */
import { FlexRender, useTable, type OnChangeFn, type RowData } from "@tanstack/react-table"
import { InboxIcon, type LucideIcon } from "lucide-react"
import { useEffect, useRef, useState, type ReactNode } from "react"

import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  dataTableFeatures,
  type DataTableColumns,
  type DataTableSorting,
} from "@/shared/components/data-table/data-table-features"
import {
  DataTablePagination,
  type DataTablePaginationState,
} from "@/shared/components/data-table/DataTablePagination"
import {
  DataTableToolbar,
  type DataTableSearch,
} from "@/shared/components/data-table/DataTableToolbar"
import { EmptyState } from "@/shared/components/empty-state/EmptyState"
import { ErrorState } from "@/shared/components/error-state/ErrorState"
import { sharedLabels } from "@/shared/labels"
import type { ApiErrorKind } from "@/shared/lib/api/api-error"

type DataTableProps<TData extends RowData> = {
  columns: DataTableColumns<TData>
  data: readonly TData[]
  getRowId?: (row: TData) => string
  /** Pointer rested on (or keyboard focus entered) a row: prefetch its details. */
  onRowIntent?: (row: TData) => void

  /** First load only: shows skeleton rows. */
  isLoading?: boolean
  /** Any running request: a thin progress line above the rows (rows stay visible). */
  isFetching?: boolean
  error?: { title?: string; description?: string; message?: string; kind?: ApiErrorKind } | null
  onRetry?: () => void
  isRetrying?: boolean

  emptyIcon?: LucideIcon
  emptyTitle?: string
  emptyDescription?: string

  search?: DataTableSearch
  filters?: ReactNode
  actions?: ReactNode

  pagination?: DataTablePaginationState & {
    onPageChange: (page: number) => void
    onPageSizeChange?: (pageSize: number) => void
    pageSizeOptions?: readonly number[]
  }

  sorting?: DataTableSorting
  onSortingChange?: OnChangeFn<DataTableSorting>
}

/** Hover time before a row counts as intent, so moving across the table prefetches nothing. */
const ROW_INTENT_MS = 150
const SKELETON_ROWS = 6

export function DataTable<TData extends RowData>({
  columns,
  data,
  getRowId,
  onRowIntent,
  isLoading = false,
  isFetching = false,
  error,
  onRetry,
  isRetrying,
  emptyIcon = InboxIcon,
  emptyTitle = sharedLabels.states.emptyTitle,
  emptyDescription,
  search,
  filters,
  actions,
  pagination,
  sorting,
  onSortingChange,
}: DataTableProps<TData>) {
  const table = useTable({
    features: dataTableFeatures,
    columns: columns as DataTableColumns<TData>[number][],
    data: data as TData[],
    getRowId: getRowId ? (row) => getRowId(row) : undefined,
    manualSorting: true,
    enableSorting: Boolean(onSortingChange),
    state: { sorting: sorting ?? [] },
    onSortingChange,
  })

  const headerGroups = table.getHeaderGroups()
  const rows = table.getRowModel().rows
  const motion = useRowMotion(rows.map((row) => row.id), Boolean(getRowId))

  const intentTimer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(intentTimer.current), [])
  const cancelIntent = () => window.clearTimeout(intentTimer.current)
  const startIntent = (row: TData) => {
    cancelIntent()
    intentTimer.current = window.setTimeout(() => onRowIntent?.(row), ROW_INTENT_MS)
  }

  let body: ReactNode
  if (isLoading) {
    body = (
      <div role="status" aria-label={sharedLabels.states.loading} className="flex flex-col gap-3 p-3">
        {Array.from({ length: SKELETON_ROWS }, (_, index) => (
          <Skeleton key={index} className="h-8 w-full" />
        ))}
      </div>
    )
  } else if (error) {
    body = (
      <ErrorState
        bordered={false}
        title={error.title}
        kind={error.kind}
        description={error.description ?? error.message}
        onRetry={onRetry}
        isRetrying={isRetrying}
      />
    )
  } else if (rows.length === 0) {
    body = (
      <EmptyState
        bordered={false}
        icon={emptyIcon}
        title={emptyTitle}
        description={emptyDescription}
      />
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <DataTableToolbar search={search} filters={filters} actions={actions} />

      <div className="relative overflow-hidden rounded-lg border bg-card">
        {isFetching && !isLoading && (
          <div
            role="status"
            aria-label={sharedLabels.states.updating}
            className="absolute inset-x-0 top-0 z-10 h-0.5 animate-pulse bg-primary"
          />
        )}
        <Table aria-busy={isLoading || isFetching || undefined}>
          <TableHeader className="bg-muted">
            {headerGroups.map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id} colSpan={header.colSpan} className="text-start">
                    {header.isPlaceholder ? null : <FlexRender header={header} />}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          {!body && (
            <TableBody key={motion.view} className={motion.view > 0 ? "m-fade" : undefined}>
              {rows.map((row) => (
                <TableRow
                  key={row.id}
                  className={motion.fresh.has(row.id) ? "m-flash" : undefined}
                  {...(onRowIntent && {
                    onMouseEnter: () => startIntent(row.original),
                    onMouseLeave: cancelIntent,
                    onFocus: () => startIntent(row.original),
                    onBlur: cancelIntent,
                  })}
                >
                  {row.getAllCells().map((cell) => (
                    <TableCell key={cell.id}>
                      <FlexRender cell={cell} />
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          )}
        </Table>
        {/* States render outside the scrollable table so they stay readable on narrow screens. */}
        {body && <div className="border-t">{body}</div>}
      </div>

      {pagination && (
        <DataTablePagination
          page={pagination.page}
          pageSize={pagination.pageSize}
          total={pagination.total}
          onPageChange={pagination.onPageChange}
          onPageSizeChange={pagination.onPageSizeChange}
          pageSizeOptions={pagination.pageSizeOptions}
          disabled={isLoading}
        />
      )}
    </div>
  )
}

/**
 * Which rows are new since the last render. Adjusts state during render (no effect, no extra paint):
 * no row in common → a new view (`view` counts up, the body fades in); some in common → the newcomers flash.
 * Index ids (no getRowId) cannot tell an added row from a shifted one, so they never flash.
 */
function useRowMotion(ids: string[], stableIds: boolean) {
  const key = ids.join(" ")
  const [state, setState] = useState({ key, ids, view: 0, fresh: new Set<string>() })
  if (state.key !== key) {
    const before = new Set(state.ids)
    const kept = ids.filter((id) => before.has(id)).length
    const newView = state.ids.length > 0 && kept === 0
    const fresh = stableIds && kept > 0 ? new Set(ids.filter((id) => !before.has(id))) : new Set<string>()
    setState({ key, ids, view: newView ? state.view + 1 : state.view, fresh })
  }
  return state
}
