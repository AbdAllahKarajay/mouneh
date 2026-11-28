import type { ProductCardData } from "@/components/shared/ProductCard"
import { PRODUCTS } from "@/features/products/data"
import { ASSETS } from "@/lib/assets"

export const DETAIL_ONLY_PRODUCTS: readonly ProductCardData[] = [
    {
        id: "makdous",
        name: "مكدوس",
        grandmaName: "أم خالد",
        rating: 4.9,
        price: "125,000 ل.س",
        unit: "مرطبان (800 غ)",
        availability: "available",
        image: ASSETS.mounehMakdous,
    },
]

const POOL: readonly ProductCardData[] = [...PRODUCTS, ...DETAIL_ONLY_PRODUCTS]

export function getRelatedProducts(ids: readonly string[]) {
    return ids
    .map((id) => POOL.find((item) => item.id === id))
    .filter((item) => item !== undefined)
}