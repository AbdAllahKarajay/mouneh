import type { ProductCardData } from "@/components/shared/ProductCard"
import type { CatalogProductResult } from "./types"

export function toCardData(p: CatalogProductResult): ProductCardData {
  return {
    id: String(p.id),
    name: p.name,
    grandmaName: p.grandma.name,
    grandma: p.grandma,
    channels: p.channels,
    isBox: p.is_box,
    rating: p.rating_avg ?? undefined,
    price: p.price,
    unit: p.sale_unit,
    availability: p.availability === "made_to_order" ? "preorder" : p.availability,
    image: p.images[0]?.image_url ?? "",
  }
}
