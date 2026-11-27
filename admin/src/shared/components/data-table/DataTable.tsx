/**
 * @component DataTable
 * @feature shared
 * @purpose Generic, reusable table for every dashboard list (orders, zones, admins, ...).
 * @props columns, data, getRowId, isLoading, error/onRetry, empty texts,
 *        search / filters / actions (toolbar), pagination (server-side), sorting (server-side).
 * @data Rows are provided by the caller from a feature hook; this component fetches nothing.
 * @rules - No business logic (no order statuses, no transitions, no permissions).
 *        - Sorting and pagination are reported to the caller and applied by the Backend.
 *        - States: loading → error → empty → rows. Narrow screens scroll inside the table.
 * @uses TanStack Table v9, Table, DataTableToolbar, DataTablePagination,
 *       LoadingState, ErrorState, EmptyState
 * @used-by feature list pages
 */
import { FlexRender, useTable, type OnChangeFn, type RowData } from "@tanstack/react-table"
import { InboxIcon, type LucideIcon } from "lucide-react"
import type { ReactNode } from "react"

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
import { LoadingState } from "@/shared/components/loading-state/LoadingState"
import { sharedLabels } from "@/shared/labels"

type DataTableProps<TData extends RowData> = {
  columns: DataTableColumns<TData>
  data: readonly TData[]
  getRowId?: (row: TData) => string

  isLoading?: boolean
  error?: { title?: string; description?: string } | null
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

export function DataTable<TData extends RowData>({
  columns,
  data,
  getRowId,
  isLoading = false,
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
  const columnCount = headerGroups.at(-1)?.headers.length ?? columns.length
  const rows = table.getRowModel().rows

  let body: ReactNode
  if (isLoading) {
    body = <LoadingState />
  } else if (error) {
    body = (
      <ErrorState
        bordered={false}
        title={error.title}
        description={error.description}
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

      <div className="overflow-hidden rounded-lg border bg-card">
        <Table aria-busy={isLoading || undefined}>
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
          <TableBody>
            {body ? (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={columnCount} className="p-0 whitespace-normal">
                  {body}
                </TableCell>
              </TableRow>
            ) : (
              rows.map((row) => (
                <TableRow key={row.id}>
                  {row.getAllCells().map((cell) => (
                    <TableCell key={cell.id}>
                      <FlexRender cell={cell} />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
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
