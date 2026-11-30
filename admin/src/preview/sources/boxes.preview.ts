/**
 * @source boxesPreviewTransport
 * @feature preview (TEMPORARY)
 * @purpose Serves the preview boxes, products, lookups and voice messages through the raw boxes
 *          transport (Swagger shapes), with the list filters and paging applied like the Backend.
 * @rules - TODO: Replace with real API integration (delete with src/preview/).
 *        - Reads only: create / update / images / uploads / voice-message saves fail with "not
 *          available in preview" (no fake success).
 * @used-by features/boxes/api/boxes.api.ts (only when PREVIEW_DATA_ENABLED)
 */
import type { BoxesTransport } from "@/features/boxes/api/boxes.api"
import { PREVIEW_GRANDMAS } from "@/preview/data/orders.data"
import { PREVIEW_PRODUCTS, PREVIEW_VOICE_MESSAGES } from "@/preview/data/products.data"
import { PREVIEW_CATEGORIES, PREVIEW_SEASONS } from "@/preview/data/taxonomy.data"
import { matchesText, paginate, previewDelay, previewUnavailable } from "@/preview/preview-helpers"
import { ApiError } from "@/shared/lib/api/api-error"

export const boxesPreviewTransport: BoxesTransport = {
  list: (query, signal) => {
    const rows = PREVIEW_PRODUCTS.filter(
      (p) =>
        p.is_box &&
        matchesText([p.name], query.q) &&
        (!query.status || p.status === query.status) &&
        (!query.grandma_id || p.grandma.id === query.grandma_id)
    )
    return previewDelay(paginate(rows, query.page, query.limit), signal)
  },
  grandmaProducts: (grandmaId, signal) =>
    previewDelay(paginate(PREVIEW_PRODUCTS.filter((p) => !p.is_box && p.grandma.id === grandmaId), 1, 100), signal),
  get: (productId, signal) => {
    const found = PREVIEW_PRODUCTS.find((p) => p.id === productId)
    return found ? previewDelay(found, signal) : Promise.reject(new ApiError("not_found"))
  },
  create: () => previewUnavailable(),
  update: () => previewUnavailable(),
  addImage: () => previewUnavailable(),
  removeImage: () => previewUnavailable(),
  grandmas: (signal) =>
    previewDelay(
      paginate(
        PREVIEW_GRANDMAS.map((g) => ({ id: g.id, name: g.name, status: "active" as const, is_grandma_of_month: false })),
        1,
        100
      ),
      signal
    ),
  categories: (signal) => previewDelay(PREVIEW_CATEGORIES, signal),
  seasons: (signal) => previewDelay(PREVIEW_SEASONS, signal),
  voiceMessages: (grandmaId, signal) => previewDelay(PREVIEW_VOICE_MESSAGES.filter((m) => m.grandma_id === grandmaId), signal),
  createVoiceMessage: () => previewUnavailable(),
  updateVoiceMessage: () => previewUnavailable(),
  uploadImage: () => previewUnavailable(),
  uploadAudio: () => previewUnavailable(),
}
