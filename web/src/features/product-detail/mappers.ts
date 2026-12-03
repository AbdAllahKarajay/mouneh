import type { Schemas } from "@/api/contract"
import type { DetailSummaryData } from "@/components/shared/product-detail/detail"
import { toCardData } from "@/features/products/mappers"
import { ROUTES } from "@/lib/routes"

export function toDetail(product: Schemas["Product"]): DetailSummaryData & {
  category: { label: string; href: string }
  images: { src: string; alt: string }[]
} {
  const { category, grandma, storage_method, lead_time_days, stock } = product
  return {
    name: product.name,
    badge: { available: "متوفر", unavailable: "غير متوفر", made_to_order: "طلب مسبق" }[product.availability],
    grandma: { id: grandma.id, name: grandma.name },
    category: { label: category.name, href: product.is_box ? ROUTES.boxes : "/products?category=" + encodeURIComponent(category.id) },
    rating: product.rating_avg ?? undefined,
    price: product.price,
    unit: product.sale_unit,
    description: product.description ?? "",
    images: product.images.map(({ image_url }) => ({ src: image_url, alt: product.name })),
    facts: [
      ...(storage_method ? [{ label: "طريقة التخزين", value: storage_method }] : []),
      ...(lead_time_days != null ? [{ label: "مدة التحضير", value: lead_time_days + " يوم" }] : []),
      ...(stock != null ? [{ label: "المخزون", value: String(stock) }] : []),
    ],
  }
}

export function toRelatedCards(items: Schemas["Product"][], id: string) {
  return items.filter((product) => product.id !== id).slice(0, 4).map(toCardData)
}
