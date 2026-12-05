/**
 * @module shared/voice-messages/voice-messages
 * @feature shared
 * @purpose Grandma voice recordings (several per grandma): types, API calls and Arabic labels.
 *          Moved out of boxes (Farah, 2026-12-05) so the grandmas page can manage them.
 * @data Swagger GET/POST /admin/grandmas/{id}/voice-messages, PUT /admin/voice-messages/{id},
 *       POST /admin/uploads/audio (multipart → stable URL saved as `audio_url`, ADR-026).
 * @rules - Permissions: list ← grandmas.view, add / edit ← grandmas.create_edit (§12 Q13).
 *        - No QR in the dashboard (Farah, 2026-12-01). No delete endpoint: a recording is turned off instead.
 *        - Components never see raw responses.
 * @uses apiRequest
 * @used-by useGrandmaVoices, GrandmaVoicesDialog
 */
import { apiRequest } from "@/shared/lib/api/api-client"
import type { ApiSchema } from "@/shared/types/api"

type RawVoiceMessage = ApiSchema<"VoiceMessage">
export type VoiceMessageInput = ApiSchema<"VoiceMessageInput">
export type VoiceMessageStatus = ApiSchema<"VoiceMessageStatus">

export type VoiceMessage = {
  id: string
  grandma_id: string
  title: string | null
  audio_url: string
  status: VoiceMessageStatus
}

const id = (value: string) => encodeURIComponent(value)

function toVoiceMessage(raw: RawVoiceMessage): VoiceMessage {
  return { id: raw.id, grandma_id: raw.grandma_id, title: raw.title ?? null, audio_url: raw.audio_url, status: raw.status }
}

function fileForm(file: File) {
  const form = new FormData()
  form.append("file", file)
  return form
}

export const voiceMessagesApi = {
  async list(grandmaId: string, signal?: AbortSignal) {
    const raw = await apiRequest<RawVoiceMessage[]>({
      method: "GET",
      url: `/admin/grandmas/${id(grandmaId)}/voice-messages`,
      signal,
    })
    return raw.map(toVoiceMessage)
  },
  async save(grandmaId: string, messageId: string | null, body: VoiceMessageInput) {
    const raw = await apiRequest<RawVoiceMessage>(
      messageId
        ? { method: "PUT", url: `/admin/voice-messages/${id(messageId)}`, data: body }
        : { method: "POST", url: `/admin/grandmas/${id(grandmaId)}/voice-messages`, data: body }
    )
    return toVoiceMessage(raw)
  },
  async uploadAudio(file: File) {
    return (await apiRequest<ApiSchema<"MediaUploadResult">>({ method: "POST", url: "/admin/uploads/audio", data: fileForm(file) })).url
  },
}

export const voiceStatusLabels: Record<VoiceMessageStatus, string> = { active: "مفعّل", inactive: "معطّل" }

export const voiceLabels = {
  open: "الأصوات",
  column: "الرسائل الصوتية",
  dialogTitle: (name: string) => `أصوات ${name}`,
  dialogDescription: "يمكن إضافة أكثر من تسجيل صوتي للجدة. التسجيل المفعّل يصل للعميل، والمعطّل يبقى محفوظاً دون أن يظهر.",
  count: (n: number) => (n === 0 ? "لا تسجيلات" : n === 1 ? "تسجيل واحد" : n === 2 ? "تسجيلان" : `${n} تسجيلات`),
  add: "إضافة صوت",
  addAnother: "إضافة صوت آخر",
  untitled: "تسجيل بدون عنوان",
  edit: "تعديل",
  empty: "لا توجد تسجيلات لهذه الجدة بعد",
  emptyHint: "أضف أول تسجيل بصوتها، ويمكن إضافة غيره لاحقاً.",
  title: "العنوان",
  titleHint: "مثلاً: «تهنئة العيد» أو «طريقة المكدوس».",
  audioUrl: "أو رابط التسجيل",
  status: "الحالة",
  addTitle: "إضافة صوت",
  editTitle: "تعديل التسجيل",
  formDescription: (name: string) => `تسجيل جديد لـ ${name}. ارفع الملف أو ضع رابطه.`,
  audioUrlInvalid: "أدخل رابطاً صحيحاً يبدأ بـ http:// أو https://",
  close: "إغلاق",
}
