/**
 * @component DataTablePagination
 * @feature shared
 * @purpose Server-side pagination controls: page size, page indicator, first/prev/next/last.
 * @props page (1-based), pageSize, total (from the Backend), onPageChange, onPageSizeChange,
 *        pageSizeOptions, disabled.
 * @rules Never slices data locally; it only reports the requested page to the caller.
 *        Pagination contract (page/limit vs cursor) is still open (IMPLEMENTATION_PLAN §15 Q9).
 * @uses Button, Select
 * @used-by DataTable
 */
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronsLeftIcon,
  ChevronsRightIcon,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { sharedLabels } from "@/shared/labels"

export type DataTablePaginationState = {
  page: number
  pageSize: number
  total: number
}

type DataTablePaginationProps = DataTablePaginationState & {
  onPageChange: (page: number) => void
  onPageSizeChange?: (pageSize: number) => void
  pageSizeOptions?: readonly number[]
  disabled?: boolean
}

export function DataTablePagination({
  page,
  pageSize,
  total,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [10, 20, 50],
  disabled = false,
}: DataTablePaginationProps) {
  const labels = sharedLabels.table
  const pageCount = Math.max(1, Math.ceil(total / Math.max(1, pageSize)))
  const canPrevious = !disabled && page > 1
  const canNext = !disabled && page < pageCount

  return (
    <div className="flex flex-col-reverse items-center justify-between gap-3 px-2 py-1 text-sm text-muted-foreground sm:flex-row">
      <span>{labels.totalRows(total)}</span>
      <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-6">
        {onPageSizeChange && (
          <div className="flex items-center gap-2">
            <span className="hidden sm:inline">{labels.rowsPerPage}</span>
            <Select
              value={String(pageSize)}
              onValueChange={(value) => onPageSizeChange(Number(value))}
              disabled={disabled}
            >
              <SelectTrigger size="sm" className="w-18" aria-label={labels.rowsPerPage}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent side="top">
                {pageSizeOptions.map((size) => (
                  <SelectItem key={size} value={String(size)}>
                    {size}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
        <span className="font-medium text-foreground">{labels.pageOf(page, pageCount)}</span>
        <div className="flex items-center gap-1">
          <Button
            variant="outline"
            size="icon-sm"
            className="hidden sm:inline-flex"
            disabled={!canPrevious}
            onClick={() => onPageChange(1)}
            aria-label={labels.firstPage}
          >
            <ChevronsLeftIcon className="rtl:rotate-180" />
          </Button>
          <Button
            variant="outline"
            size="icon-sm"
            disabled={!canPrevious}
            onClick={() => onPageChange(page - 1)}
            aria-label={labels.previousPage}
          >
            <ChevronLeftIcon className="rtl:rotate-180" />
          </Button>
          <Button
            variant="outline"
            size="icon-sm"
            disabled={!canNext}
            onClick={() => onPageChange(page + 1)}
            aria-label={labels.nextPage}
          >
            <ChevronRightIcon className="rtl:rotate-180" />
          </Button>
          <Button
            variant="outline"
            size="icon-sm"
            className="hidden sm:inline-flex"
            disabled={!canNext}
            onClick={() => onPageChange(pageCount)}
            aria-label={labels.lastPage}
          >
            <ChevronsRightIcon className="rtl:rotate-180" />
          </Button>
        </div>
      </div>
    </div>
  )
}
