import type { GrandmaDetail, GrandmaDetailResponse } from "./data"

export function toGrandmaDetail(g: GrandmaDetailResponse): GrandmaDetail {
  return {
    id: String(g.id),
    name: g.name,
    image: g.image_url?.trim() || undefined,
    rating: null,
    story: g.story ?? g.bio ?? undefined,
    audio: (g.voice_messages ?? []).map((voice) => ({
      uuid: voice.uuid,
      title: voice.title ?? `اسمع ${g.name}`,
    })),
    recipes: (g.recipes ?? []).map((r) => ({ id: r.id, title: r.title, description: r.content })),
  }
}
