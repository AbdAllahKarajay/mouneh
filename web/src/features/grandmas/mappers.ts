import type { components } from "@/api/schema"
import type { GrandmaCardData } from "./types"

type ApiGrandma = components["schemas"]["Grandma"]

export function toCardData(g: ApiGrandma): GrandmaCardData {
  return {
    id: g.id,
    name: g.name,
    description: g.bio ?? g.story ?? "",
    rating: g.avg_rating ?? null,
    image: g.image_url ?? undefined,
  }
}