/**
 * @data PREVIEW_PRODUCTS, PREVIEW_VOICE_MESSAGES
 * @feature preview (TEMPORARY)
 * @purpose A few products and two boxes in the raw Swagger `AdminProduct` shape (boxes link to
 *          the products they contain), plus grandma voice recordings (raw shape keeps uuid /
 *          public_url; the dashboard does not use them — no QR).
 * @rules TODO: Replace with real API integration (delete with src/preview/).
 *        Product names match the preview orders.
 * @used-by boxes.preview.ts
 */
import { PREVIEW_GRANDMAS } from "@/preview/data/orders.data"
import { PREVIEW_CATEGORIES, PREVIEW_SEASONS } from "@/preview/data/taxonomy.data"
import type { ApiSchema } from "@/shared/types/api"

type RawProduct = ApiSchema<"AdminProduct">

const [ummMohammad, fatima] = PREVIEW_GRANDMAS
const [cooked, pantry, boxes] = PREVIEW_CATEGORIES
const winter = PREVIEW_SEASONS[0]
const STAMP = "2026-10-01T10:00:00+03:00"

export const PREVIEW_VOICE_MESSAGES: ApiSchema<"VoiceMessage">[] = [
  {
    id: "1",
    uuid: "6f1c2a7e-3b84-4d0e-9a51-2c7d8e9f0a11",
    grandma_id: ummMohammad.id,
    title: "حكاية المكدوس",
    audio_url: "https://cdn.example.com/voice/umm-mohammad-1.mp3",
    status: "active",
    public_url: "https://mouneh.example/voice/6f1c2a7e-3b84-4d0e-9a51-2c7d8e9f0a11",
  },
  {
    id: "2",
    uuid: "a3d9e1f4-7c62-4b8a-8e0d-5f1b2c3d4e22",
    grandma_id: ummMohammad.id,
    title: "دعاء الضيافة",
    audio_url: "https://cdn.example.com/voice/umm-mohammad-2.mp3",
    status: "inactive",
    public_url: "https://mouneh.example/voice/a3d9e1f4-7c62-4b8a-8e0d-5f1b2c3d4e22",
  },
  {
    id: "3",
    uuid: "c8b7a6f5-1e2d-4c3b-9a8f-7e6d5c4b3a33",
    grandma_id: fatima.id,
    title: "سرّ المعمول",
    audio_url: "https://cdn.example.com/voice/fatima-1.mp3",
    status: "active",
    public_url: "https://mouneh.example/voice/c8b7a6f5-1e2d-4c3b-9a8f-7e6d5c4b3a33",
  },
]

function product(
  id: string,
  grandma: { id: string; name: string },
  category: (typeof PREVIEW_CATEGORIES)[number],
  name: string,
  price: number,
  sale_unit: string,
  shipping: boolean,
  extra: Partial<RawProduct> = {}
): RawProduct {
  return {
    id,
    grandma: { id: grandma.id, name: grandma.name },
    category,
    name,
    price,
    sale_unit,
    status: "active",
    fulfillment_type: "ready",
    stock: 20,
    allow_scheduling: false,
    channels: { regular: true, shipping, event: false },
    availability: "available",
    is_box: false,
    images: [],
    created_at: STAMP,
    updated_at: STAMP,
    ...extra,
  }
}

export const PREVIEW_PRODUCTS: RawProduct[] = [
  product("51", ummMohammad, cooked, "ورق عنب بزيت الزيتون", 7, "كغ", false),
  product("52", ummMohammad, pantry, "مكدوس باذنجان", 4, "برطمان", true),
  product("53", ummMohammad, pantry, "دبس رمان", 5, "زجاجة", true),
  product("61", fatima, cooked, "معمول بالتمر", 18, "علبة 1 كغ", false),
  product("63", fatima, pantry, "مربى التين", 4.5, "برطمان", true),
  product("90", ummMohammad, boxes, "صندوق مونة أم محمد", 22, "صندوق", true, {
    description: "تشكيلة من مونة البيت لموسم الشتاء.",
    season: winter,
    stock: 6,
    is_box: true,
    box: {
      voice_message_id: "1",
      items: [
        { id: "1", product_id: "52", quantity: 2 },
        { id: "2", product_id: "53", quantity: 1 },
        { id: "3", item_name: "بطاقة وصفة مكتوبة بخط اليد", quantity: 1 },
      ],
    },
  }),
  product("62", fatima, boxes, "صندوق مونة الشتاء", 25, "صندوق", false, {
    fulfillment_type: "made_to_order",
    lead_time_days: 3,
    stock: null,
    allow_scheduling: true,
    availability: "made_to_order",
    status: "draft",
    is_box: true,
    box: {
      items: [
        { id: "4", product_id: "61", quantity: 1 },
        { id: "5", product_id: "63", quantity: 2 },
      ],
    },
  }),
]
