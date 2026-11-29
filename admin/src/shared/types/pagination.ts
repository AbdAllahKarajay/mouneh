/**
 * @types pagination
 * @feature shared
 * @purpose List contract shared by every paginated endpoint (Swagger `PageMeta`).
 * @rules - Lists are `{ data: T[], meta: { page, limit, total, total_pages } }`; `page` starts at 1.
 *        - Totals and page counts always come from the Backend.
 *        - Every sort appends `id` as a tie-breaker on the Backend (PageMeta description).
 * @uses shared/types/api
 * @used-by feature API services and list hooks, DataTable pagination
 */
import type { ApiSchema } from "@/shared/types/api"

export type PaginationParams = {
  page: number
  limit: number
}

export type PaginationMeta = ApiSchema<"PageMeta">

export type PaginatedResponse<TItem> = {
  data: TItem[]
  meta: PaginationMeta
}
