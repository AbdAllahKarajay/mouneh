import type { components } from "@/api/schema"

type ApiGrandma = components["schemas"]["Grandma"]

const BIO = "الأكل من إيدين تيتة إلو لذة خاصة"

function make(id: string, name: string, month = false): ApiGrandma {
  return {
    id,
    name,
    image_url: null,
    story: null,
    bio: BIO,
    status: "active",
    is_grandma_of_month: month,
    avg_rating: 4.9,
  }
}

export const MOCK_GRANDMAS: ApiGrandma[] = [
  make("1", "تيتة أم أحمد", true),
  make("2", "تيتة أم خالد"),
  make("3", "تيتة أم حمزة"),
  make("4", "تيتة أم علاء"),
  make("5", "تيتة أم عبيدة"),
  make("6", "تيتة أم محمد"),
]

type ApiGrandmaDetail = components["schemas"]["GrandmaDetail"]

export function getMockGrandmaDetail(id: string): ApiGrandmaDetail | undefined {
  const g = MOCK_GRANDMAS.find((item) => item.id === id)
  if (!g) return undefined

  return {
    ...g,
    story: `تستيقظ ${g.name} مع الفجر لتفقد مرطبانات المكدوس ومربى الورد في شرفة بيتها، وتنتظر رسائلها الصوتية مع كل صندوق.`,
    recipes: [
      { id: `${id}-1`, grandma_id: id, title: "ورق عنب" },
      { id: `${id}-2`, grandma_id: id, title: "مقلوبة" },
      { id: `${id}-3`, grandma_id: id, title: "مربى مشمش" },
    ],
    voice_messages: [
      {
        uuid: `00000000-0000-4000-8000-00000000000${id}`,
        audio_url: "/audio/sample.mp3",
        title: `اسمع ${g.name}`,
        grandma: { id: g.id, name: g.name },
      },
    ],
  }
}