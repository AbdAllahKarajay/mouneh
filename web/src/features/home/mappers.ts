import type { components } from "@/api/schema"
import { formatPrice } from "@/components/shared/product-detail/detail"
import { toCardData as toGrandmaCard } from "@/features/grandmas/mappers"
import type { GrandmaOfMonth, SeasonBox } from "./types"

type ApiProduct = components["schemas"]["Product"]
type ApiGrandma = components["schemas"]["Grandma"]

const AVAILABILITY_LABELS: Record<ApiProduct["availability"], string> = {
  available: "متوفر",
  made_to_order: "طلب مسبق",
  unavailable: "غير متوفر",
}

export function toGrandmaOfMonth(g: ApiGrandma): GrandmaOfMonth {
  return { ...toGrandmaCard(g), story: g.story ?? g.bio ?? undefined }
}

export function toSeasonBox(p: ApiProduct): SeasonBox {
  const tags = [AVAILABILITY_LABELS[p.availability]]
  if (p.season) {
    tags.push(p.season.status === "active" ? "موسم نشط" : p.season.name)
  }

  return {
    id: p.id,
    title: p.name,
    grandmaName: p.grandma.name,
    rating: p.rating_avg ?? null,
    price: formatPrice(p.price),
    tags,
    description: p.description ?? undefined,
    image: p.images[0]?.image_url,
  }
}