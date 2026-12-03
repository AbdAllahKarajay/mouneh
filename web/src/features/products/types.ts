import type { components, operations } from "@/shared/types/api/schema"
import type {
    ProductAvailability,
    ProductCardData,
} from "@/components/shared/ProductCard"

export type { ProductAvailability }

export type ProductCategory = "cooked" | "mouneh" | "boxes"
export type CatalogProductResult = components["schemas"]["Product"]
export type ProductSort = NonNullable<NonNullable<operations["listProducts"]["parameters"]["query"]>["sort"]>

export type Option<T extends string = string> = {
    id: T
    label: string
}

export type CatalogProduct = ProductCardData & {
    category: ProductCategory
    grandmaId: string
    seasonId?: string
}

export type FiltersState = {
    category: string
    grandmaId: string
    seasonId: string
    sort?: ProductSort
    availability: ProductAvailability[]
}
