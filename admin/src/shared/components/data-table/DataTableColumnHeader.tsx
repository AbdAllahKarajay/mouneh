/**
 * @component DataTableColumnHeader
 * @feature shared
 * @purpose Sortable column header button (asc → desc → none).
 * @props column: TanStack column; title: Arabic header text.
 * @rules Only toggles the sorting state; the Backend performs the sorting.
 * @uses Button
 * @used-by feature column definitions
 */
import type { CellData, Column, RowData } from "@tanstack/react-table"
import { ArrowDownIcon, ArrowUpIcon, ChevronsUpDownIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import type { DataTableFeatures } from "@/shared/components/data-table/data-table-features"
import { sharedLabels } from "@/shared/labels"

export function DataTableColumnHeader<TData extends RowData, TValue extends CellData = CellData>({
  column,
  title,
}: {
  column: Column<DataTableFeatures, TData, TValue>
  title: string
}) {
  if (!column.getCanSort()) return <span>{title}</span>

  const sorted = column.getIsSorted()
  const Icon = sorted === "asc" ? ArrowUpIcon : sorted === "desc" ? ArrowDownIcon : ChevronsUpDownIcon
  const label =
    sorted === "asc" ? sharedLabels.table.sortDescending : sharedLabels.table.sortAscending

  return (
    <Button
      variant="ghost"
      size="sm"
      className="-ms-2 h-8 data-[sorted=true]:text-foreground"
      data-sorted={sorted ? true : undefined}
      aria-label={`${title} — ${label}`}
      onClick={column.getToggleSortingHandler()}
    >
      {title}
      <Icon className="size-3.5 text-muted-foreground" />
    </Button>
  )
}
