/**
 * @types box
 * @feature boxes
 * @purpose Raw Swagger shapes (API layer only), box models and form values for boxes and
 *          grandma voice messages.
 * @rules - A box is a product with a `box` part (Swagger ProductInput.box): same product fields
 *          (grandma, category, season, price, unit, stock, fulfillment, channels…) + contents and
 *          an optional voice message. Its stock is independent of its contents (concept §18).
 *        - `channels.shipping` is the shipping eligibility (Swagger A-04).
 *        - Voice messages: one or more recordings per grandma, active | inactive. No QR in the
 *          dashboard (Farah, 2026-12-01).
 * @spec concept.md §18 (الصناديق), §34 · swagger AdminProduct, ProductInput, BoxInput, VoiceMessage
 * @used-by boxes API service, hooks, pages and dialogs, boxes preview source
 */
import type { ApiQuery, ApiSchema } from "@/shared/types/api"

// ── Raw (API layer only) ───────────────────────────────────────────────────
export type RawProduct = ApiSchema<"AdminProduct">
export type RawProductPage = ApiSchema<"AdminProductPage">
export type RawVoiceMessage = ApiSchema<"VoiceMessage">
export type ProductInput = ApiSchema<"ProductInput">
export type VoiceMessageInput = ApiSchema<"VoiceMessageInput">
export type BoxesQuery = Omit<NonNullable<ApiQuery<"adminListProducts">>, "is_box"> & { page: number; limit: number }

// ── Enums ──────────────────────────────────────────────────────────────────
export type ProductStatus = ApiSchema<"ProductStatus">
export type FulfillmentType = ApiSchema<"FulfillmentType">
export type AvailabilityLabel = ApiSchema<"AvailabilityLabel">
export type VoiceMessageStatus = ApiSchema<"VoiceMessageStatus">
export type Channels = ApiSchema<"ProductChannels">

// ── Models ─────────────────────────────────────────────────────────────────
export type BoxListItem = {
  id: string
  name: string
  image_url: string | null
  grandma_name: string
  price: number
  sale_unit: string
  status: ProductStatus
  availability: AvailabilityLabel
  stock: number | null
  channels: Channels
  items_count: number
}

export type BoxContentItem = {
  /** Linked product of the same grandma, or null for a free-text item (A-03). */
  product_id: string | null
  item_name: string
  quantity: number
}

export type Box = {
  id: string
  grandma_id: string
  category_id: string
  season_id: string | null
  name: string
  description: string
  price: number
  sale_unit: string
  storage_method: string
  status: ProductStatus
  fulfillment_type: FulfillmentType
  lead_time_days: number | null
  stock: number | null
  allow_scheduling: boolean
  channels: Channels
  voice_message_id: string | null
  items: BoxContentItem[]
  images: { id: string; image_url: string }[]
}

/** A product of the box's grandma that can go inside the box. */
export type ContentProductOption = { id: string; name: string; shippable: boolean }

export type Option = { id: string; name: string }

export type CategoryOption = Option & { allows_shipping: boolean }

export type VoiceMessage = {
  id: string
  grandma_id: string
  title: string | null
  audio_url: string
  status: VoiceMessageStatus
}

/** Swagger upload limits (ADR-026). The Backend re-checks the real content. */
export const UPLOAD_LIMITS = {
  image: { types: ["image/jpeg", "image/png", "image/webp"], maxBytes: 5 * 1024 * 1024, accept: ".jpg,.jpeg,.png,.webp" },
  audio: { types: ["audio/mpeg", "audio/mp4", "audio/x-m4a", "audio/m4a"], maxBytes: 20 * 1024 * 1024, accept: ".mp3,.m4a" },
} as const
