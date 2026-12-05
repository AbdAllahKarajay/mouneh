/**
 * @service boxesApi
 * @feature boxes
 * @purpose Boxes (products with a `box` part), their images and the products a box may contain.
 *          Grandma voice messages live in shared/voice-messages (2026-12-05).
 * @data Swagger GET/POST /admin/products (is_box=true), GET/PUT /admin/products/{id},
 *       POST/DELETE /admin/products/{id}/images.
 * @rules - No UI logic; components never see raw responses.
 *        - Images go through POST /admin/uploads/images (multipart, S3) which returns a stable
 *          URL; that URL is then saved as `image_url` (Swagger v3.1.0, ADR-026).
 *        - No QR in the dashboard (Farah, 2026-12-01): a box keeps its `voice_message_id` as
 *          received; the dashboard never sets or shows it.
 *        - Business rules (made-to-order, stock, shipping of contents, voice message of the same
 *          grandma) are enforced by the Backend (422 / 409); the form only guides.
 * @uses apiRequest
 * @used-by boxes hooks, BoxFormDialog, BoxImagesDialog
 */
import type {
  Box,
  BoxListItem,
  BoxesQuery,
  ContentProductOption,
  ProductInput,
  RawProduct,
  RawProductPage,
} from "@/features/boxes/types/box.types"
import { apiRequest } from "@/shared/lib/api/api-client"
import type { ApiSchema } from "@/shared/types/api"
import type { PaginatedResponse } from "@/shared/types/pagination"

const id = (value: string) => encodeURIComponent(value)

const E = {
  products: "/admin/products",
  product: (productId: string) => `/admin/products/${id(productId)}`,
  images: (productId: string) => `/admin/products/${id(productId)}/images`,
  image: (productId: string, imageId: string) => `/admin/products/${id(productId)}/images/${id(imageId)}`,
  uploadImage: "/admin/uploads/images",
} as const

const fileForm = (file: File) => {
  const form = new FormData()
  form.append("file", file)
  return form
}

const LOOKUP = { page: 1, limit: 100 }

const transport = {
  list: (query: BoxesQuery & { is_box: true }, signal?: AbortSignal) =>
    apiRequest<RawProductPage>({ method: "GET", url: E.products, params: query, signal }),
  grandmaProducts: (grandmaId: string, signal?: AbortSignal) =>
    apiRequest<RawProductPage>({ method: "GET", url: E.products, params: { ...LOOKUP, grandma_id: grandmaId, is_box: false }, signal }),
  get: (productId: string, signal?: AbortSignal) => apiRequest<RawProduct>({ method: "GET", url: E.product(productId), signal }),
  create: (body: ProductInput) => apiRequest<RawProduct>({ method: "POST", url: E.products, data: body }),
  update: (productId: string, body: ProductInput) => apiRequest<RawProduct>({ method: "PUT", url: E.product(productId), data: body }),
  addImage: (productId: string, imageUrl: string) =>
    apiRequest<ApiSchema<"ProductImage">>({ method: "POST", url: E.images(productId), data: { image_url: imageUrl } }),
  removeImage: (productId: string, imageId: string) => apiRequest<void>({ method: "DELETE", url: E.image(productId, imageId) }),
  uploadImage: (file: File) =>
    apiRequest<ApiSchema<"MediaUploadResult">>({ method: "POST", url: E.uploadImage, data: fileForm(file) }),
}

function toListItem(raw: RawProduct): BoxListItem {
  return {
    id: raw.id,
    name: raw.name,
    image_url: raw.images[0]?.image_url ?? null,
    grandma_name: raw.grandma.name,
    price: raw.price,
    sale_unit: raw.sale_unit,
    status: raw.status,
    availability: raw.availability,
    stock: raw.stock ?? null,
    channels: raw.channels,
    items_count: raw.box?.items.length ?? 0,
  }
}

function toBox(raw: RawProduct): Box {
  return {
    id: raw.id,
    grandma_id: raw.grandma.id,
    category_id: raw.category.id,
    season_id: raw.season?.id ?? null,
    name: raw.name,
    description: raw.description ?? "",
    price: raw.price,
    sale_unit: raw.sale_unit,
    storage_method: raw.storage_method ?? "",
    status: raw.status,
    fulfillment_type: raw.fulfillment_type,
    lead_time_days: raw.lead_time_days ?? null,
    stock: raw.stock ?? null,
    allow_scheduling: raw.allow_scheduling,
    channels: raw.channels,
    voice_message_id: raw.box?.voice_message_id ?? null,
    items: (raw.box?.items ?? []).map((item) => ({
      product_id: item.product_id ?? null,
      item_name: item.item_name ?? "",
      quantity: item.quantity,
    })),
    images: raw.images.map((image) => ({ id: image.id, image_url: image.image_url })),
  }
}


export const boxesApi = {
  async list(query: BoxesQuery, signal?: AbortSignal): Promise<PaginatedResponse<BoxListItem>> {
    const page = await transport.list({ ...query, is_box: true }, signal)
    return { data: page.data.map(toListItem), meta: page.meta }
  },
  async get(boxId: string, signal?: AbortSignal) {
    return toBox(await transport.get(boxId, signal))
  },
  async save(boxId: string | null, body: ProductInput) {
    return toBox(await (boxId ? transport.update(boxId, body) : transport.create(body)))
  },
  addImage: (boxId: string, imageUrl: string) => transport.addImage(boxId, imageUrl),
  removeImage: (boxId: string, imageId: string) => transport.removeImage(boxId, imageId),

  async grandmaProducts(grandmaId: string, signal?: AbortSignal): Promise<ContentProductOption[]> {
    return (await transport.grandmaProducts(grandmaId, signal)).data.map((p) => ({
      id: p.id,
      name: p.name,
      shippable: p.channels.shipping,
    }))
  },

  /** Stores an image (S3) and returns its stable URL for `image_url`. */
  uploadImage: async (file: File) => (await transport.uploadImage(file)).url,
  /** Stores a recording (S3) and returns its stable URL for `audio_url`. */

}
