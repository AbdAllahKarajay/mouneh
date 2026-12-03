import type { ApiQuery, ApiSchema } from "@/shared/types/api"
import type { PaginationParams } from "@/shared/types/pagination"

export type GrandmaDuesReport = ApiSchema<"GrandmaDuesReport">
export type GrandmaDue = GrandmaDuesReport["data"][number]
type ReportQuery = NonNullable<ApiQuery<"adminGrandmaDuesReport">>
export type ReportRange = Pick<ReportQuery, "date_from" | "date_to">
export type GrandmaDuesFilters = Partial<ReportRange> & Pick<ReportQuery, "grandma_id">
export type GrandmaDuesQuery = ReportQuery & PaginationParams
