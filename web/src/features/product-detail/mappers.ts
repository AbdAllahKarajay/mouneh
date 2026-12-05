import type { Schemas } from "@/api/contract"
import { isPurchasable, type CatalogDetailFact, type DetailSummaryData } from "@/components/shared/product-detail/detail"
import { toCardData } from "@/features/products/mappers"
import { ROUTES } from "@/lib/routes"

const availabilityBadges = { available: "متوفر", unavailable: "غير متوفر", made_to_order: "طلب مسبق" }

function formatPreparationDays(days: number) {
  if (days === 1) return "يوم واحد"
  if (days === 2) return "يومان"
  return days <= 10 ? `${days} أيام` : `${days} يومًا`
}

export function toDetail(product: Schemas["Product"]): DetailSummaryData & {
  category: { label: string; href: string }
  images: { src: string; alt: string }[]
  facts: CatalogDetailFact[]
} {
  const { category, grandma, storage_method, fulfillment_type, lead_time_days, stock } = product
  // Swagger CheckoutRequest requires a delivery slot for made-to-order regular purchases.
  const regularPurchase = isPurchasable(product) && product.channels?.regular === true
  const requiresSchedule = regularPurchase && fulfillment_type === "made_to_order"
  const readyForRegularOrder = regularPurchase && fulfillment_type === "ready" && product.availability === "available"
  const facts: CatalogDetailFact[] = []

  if (storage_method) facts.push({ kind: "storage", label: "طريقة التخزين", value: storage_method })
  if (fulfillment_type === "made_to_order") {
    if (typeof lead_time_days === "number" && Number.isInteger(lead_time_days) && lead_time_days > 0) {
      facts.push({ kind: "preparation", label: "مدة التحضير", value: formatPreparationDays(lead_time_days) })
    } else {
      facts.push({ kind: "preparation", label: "التحضير", value: "يُحضّر عند الطلب" })
    }
  } else if (readyForRegularOrder) {
    facts.push({ kind: "preparation", label: "التحضير", value: "جاهز للطلب المباشر" })
  }
  if (requiresSchedule) {
    facts.push({ kind: "scheduling", label: "الجدولة", value: "إلزامية للطلب العادي" })
  } else if (readyForRegularOrder && product.allow_scheduling === true) {
    facts.push({ kind: "scheduling", label: "الجدولة", value: "اختيارية للطلب العادي" })
  }
  if (fulfillment_type === "ready" && typeof stock === "number" && Number.isFinite(stock) && stock >= 0) {
    facts.push({ kind: "stock", label: "المخزون", value: String(stock) })
  }

  return {
    name: product.name,
    badge: requiresSchedule ? "طلب مجدول" : availabilityBadges[product.availability],
    grandma: { id: grandma.id, name: grandma.name },
    category: { label: category.name, href: product.is_box ? ROUTES.boxes : "/products?category=" + encodeURIComponent(category.id) },
    rating: product.rating_avg ?? undefined,
    price: product.price,
    unit: product.sale_unit,
    description: product.description ?? "",
    images: product.images.map(({ image_url }) => ({ src: image_url, alt: product.name })),
    facts,
  }
}

export function toRelatedCards(items: Schemas["Product"][], id: string) {
  return items.filter((product) => product.id !== id).slice(0, 4).map(toCardData)
}
