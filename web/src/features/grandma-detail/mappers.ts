import type { components } from "@/api/schema"
import type { GrandmaDetail } from "./data"

type ApiGrandmaDetail = components["schemas"]["GrandmaDetail"]

export function toGrandmaDetail(g: ApiGrandmaDetail): GrandmaDetail {
  const voice = g.voice_messages[0]

  return {
    id: g.id,
    name: g.name,
    image: g.image_url ?? undefined,
    rating: g.avg_rating ?? null,
    story: g.story ?? g.bio ?? undefined,
    audio: voice
      ? { title: voice.title ?? `اسمع ${g.name}`, src: voice.audio_url }
      : undefined,
    recipes: g.recipes.map((r) => ({ id: r.id, title: r.title })),
    // TODO: productsCount / reviewsCount عند إضافتهم بالـ API
  }
}