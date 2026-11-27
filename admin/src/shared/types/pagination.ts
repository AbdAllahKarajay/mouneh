/**
 * @types pagination
 * @feature shared
 * @purpose Pagination contract for list endpoints.
 * @rules PROVISIONAL `page/limit` (IMPLEMENTATION_PLAN §15 Q9 still open; see
 *        docs/api-contracts/README.md). `page` starts at 1. Totals come from the Backend.
 * @used-by feature list queries, DataTable pagination
 */
export type PaginationParams = {
  page: number
  limit: number
}

export type PaginationMeta = {
  page: number
  limit: number
  total: number
}

export type PaginatedResponse<TItem> = {
  items: TItem[]
  meta: PaginationMeta
}

export type SortDirection = "asc" | "desc"

export type SortParams<TField extends string = string> = {
  sort_by?: TField
  sort_dir?: SortDirection
}
