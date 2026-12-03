import type { GrandmaCardData, GrandmaResponse } from "./types"

export function toCardData(g: GrandmaResponse): GrandmaCardData {
  return {
    id: String(g.id),
    name: g.name,
    description: g.bio ?? g.story ?? "",
    rating: null,
    image: g.image_url?.trim() || undefined,
  }
}
