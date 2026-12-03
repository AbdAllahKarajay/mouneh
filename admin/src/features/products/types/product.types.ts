import type { ApiQuery, ApiSchema } from "@/shared/types/api"
import type { PaginationParams } from "@/shared/types/pagination"

export type Product = ApiSchema<"AdminProduct">
export type ProductInput = Omit<ApiSchema<"ProductInput">, "box">
export type ProductImage = ApiSchema<"ProductImage">
export type ProductStatus = ApiSchema<"ProductStatus">
export type Availability = ApiSchema<"AvailabilityLabel">
export type Fulfillment = ApiSchema<"FulfillmentType">
export type Channels = ApiSchema<"ProductChannels">
export type ProductFilters = Omit<NonNullable<ApiQuery<"adminListProducts">>, "page" | "limit" | "is_box">
export type ProductsQuery = ProductFilters & PaginationParams
