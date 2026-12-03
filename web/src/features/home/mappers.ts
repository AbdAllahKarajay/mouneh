import { toCardData as toGrandmaCard } from "@/features/grandmas/mappers"
import type { GrandmaResponse } from "@/features/grandmas/types"
import type { CatalogProductResult } from "@/features/products/types"
import type { GrandmaOfMonth, SeasonBox } from "./types"

const AVAILABILITY_LABELS: Record<CatalogProductResult["availability"], string> = {
  available: "متوفر",
  made_to_order: "طلب مسبق",
  unavailable: "غير متوفر",
}

export function toGrandmaOfMonth(g: GrandmaResponse): GrandmaOfMonth {
  return { ...toGrandmaCard(g), story: g.story ?? g.bio ?? undefined }
}

export function toSeasonBox(p: CatalogProductResult): SeasonBox {
  const tags = [AVAILABILITY_LABELS[p.availability]]
  if (p.season) {
    tags.push(p.season.status === "active" ? "موسم نشط" : p.season.name)
  }

  return {
    id: String(p.id),
    title: p.name,
    grandmaName: p.grandma.name,
    rating: p.rating_avg ?? null,
    price: p.price,
    tags,
    description: p.description ?? undefined,
    image: p.images[0]?.image_url,
  }
}
