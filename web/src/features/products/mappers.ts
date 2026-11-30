import type { components } from "@/api/schema"
import type { ProductCardData } from "@/components/shared/ProductCard"
import { formatPrice } from "@/components/shared/product-detail/detail"

type ApiProduct = components["schemas"]["Product"]

export function toCardData(p: ApiProduct): ProductCardData {
  return {
    id: p.id,
    name: p.name,
    grandmaName: p.grandma.name,
    rating: p.rating_avg ?? 0,
    price: formatPrice(p.price),
    unit: p.sale_unit,
    availability: p.availability === "made_to_order" ? "preorder" : p.availability,
    image: p.images[0]?.image_url ?? "",
  }
}