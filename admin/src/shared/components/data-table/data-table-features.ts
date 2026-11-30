/**
 * @module data-table-features
 * @feature shared
 * @purpose TanStack Table v9 feature set and typed column helper for the shared DataTable.
 * @rules Sorting is registered for header toggles only; it is applied by the Backend
 *        (manualSorting). Pagination and filtering are server-side and handled outside TanStack.
 * @used-by DataTable, feature column definitions
 */
import {
  createColumnHelper,
  rowSortingFeature,
  tableFeatures,
  type ColumnDef,
  type RowData,
  type SortingState,
} from "@tanstack/react-table"

export const dataTableFeatures = tableFeatures({ rowSortingFeature })

export type DataTableFeatures = typeof dataTableFeatures

export type DataTableSorting = SortingState

/**
 * Column definitions accepted by DataTable.
 * `any` mirrors TanStack's own `columnHelper.columns()` return type: each column has
 * its own value type, so the array cannot be typed with a single TValue.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type DataTableColumns<TData extends RowData> = ReadonlyArray<ColumnDef<DataTableFeatures, TData, any>>

/** Typed column helper: `const col = createDataTableColumnHelper<Order>()`. */
export function createDataTableColumnHelper<TData extends RowData>() {
  return createColumnHelper<DataTableFeatures, TData>()
}
