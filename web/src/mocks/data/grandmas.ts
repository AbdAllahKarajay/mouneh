import type { GrandmaDetailResponse, VoiceMessageResponse } from "@/features/grandma-detail/data"
import type { GrandmaResponse } from "@/features/grandmas/types"

const BIO = "الأكل من إيدين تيتة إلو لذة خاصة"

function make(id: number, name: string, month = false): GrandmaResponse {
  return {
    id: String(id),
    name,
    image_url: null,
    story: null,
    bio: BIO,
    status: "active",
    is_grandma_of_month: month,
  }
}

export const MOCK_GRANDMAS: GrandmaResponse[] = [
  make(1, "تيتة أم أحمد", true),
  make(2, "تيتة أم خالد"),
  make(3, "تيتة أم حمزة"),
  make(4, "تيتة أم علاء"),
  make(5, "تيتة أم عبيدة"),
  make(6, "تيتة أم محمد"),
]

function getMockVoiceMessage(grandma: GrandmaResponse, origin: string): VoiceMessageResponse {
  const uuid = `00000000-0000-4000-8000-${String(grandma.id).padStart(12, "0")}`

  return {
    uuid,
    audio_url: new URL("/mock-media/voice.wav", origin).href,
    public_url: new URL(`/voice-messages/${uuid}`, origin).href,
    title: `اسمع ${grandma.name}`,
    grandma: { id: grandma.id, name: grandma.name },
  }
}

export function findMockVoiceMessage(uuid: string, origin: string): VoiceMessageResponse | undefined {
  return MOCK_GRANDMAS
    .filter((grandma) => grandma.status !== "pending")
    .map((grandma) => getMockVoiceMessage(grandma, origin))
    .find((message) => message.uuid === uuid.toLowerCase())
}

export function getMockGrandmaDetail(id: string, origin: string): GrandmaDetailResponse | undefined {
  const g = MOCK_GRANDMAS.find((item) => item.id === id && item.status !== "pending")
  if (!g) return undefined

  return {
    ...g,
    story: `تستيقظ ${g.name} مع الفجر لتفقد مرطبانات المكدوس ومربى الورد في شرفة بيتها، وتنتظر رسائلها الصوتية مع كل صندوق.`,
    recipes: [
      { id: id + "1", grandma_id: id, title: "ورق عنب" },
      { id: id + "2", grandma_id: id, title: "مقلوبة" },
      { id: id + "3", grandma_id: id, title: "مربى مشمش" },
    ],
    voice_messages: [getMockVoiceMessage(g, origin)],
  }
}
