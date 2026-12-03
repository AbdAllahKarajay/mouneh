import type { ApiQuery, ApiSchema } from "@/shared/types/api"
import type { PaginationParams } from "@/shared/types/pagination"

export type Grandma = ApiSchema<"GrandmaAdmin">
export type GrandmaInput = ApiSchema<"GrandmaInput">
export type GrandmaStatus = ApiSchema<"GrandmaStatus">
export type GrandmaFilters = Pick<NonNullable<ApiQuery<"adminListGrandmas">>, "q" | "status">
export type GrandmasQuery = GrandmaFilters & PaginationParams
