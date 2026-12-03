import { productLabels as L } from "@/features/products/labels"
import type { Product, ProductImage, ProductInput, ProductsQuery, ProductStatus } from "@/features/products/types/product.types"
import { apiRequest } from "@/shared/lib/api/api-client"
import { ApiError, toApiError } from "@/shared/lib/api/api-error"
import type { ApiSchema } from "@/shared/types/api"

const collection = "/admin/products"
const resource = (id: string) => `${collection}/${encodeURIComponent(id)}`
const images = (id: string) => `${resource(id)}/images`

export function toProductInput(product: Product): ProductInput {
  return {
    grandma_id: product.grandma.id,
    category_id: product.category.id,
    season_id: product.season?.id ?? null,
    name: product.name,
    description: product.description ?? null,
    price: product.price,
    sale_unit: product.sale_unit,
    storage_method: product.storage_method ?? null,
    status: product.status,
    fulfillment_type: product.fulfillment_type,
    lead_time_days: product.lead_time_days ?? null,
    stock: product.stock ?? null,
    allow_scheduling: product.allow_scheduling,
    channels: product.channels,
  }
}

async function getProduct(id: string, signal?: AbortSignal) {
  const product = await apiRequest<Product>({ method: "GET", url: resource(id), signal })
  if (product.is_box || product.box) throw new ApiError("not_found", { message: L.unavailableRecord })
  return product
}

function update(id: string, data: ProductInput) {
  return apiRequest<Product>({ method: "PUT", url: resource(id), data })
}

function removeImage(id: string, imageId: string) {
  return apiRequest<void>({ method: "DELETE", url: `${images(id)}/${encodeURIComponent(imageId)}` })
}

export const productsApi = {
  list: (params: ProductsQuery, signal?: AbortSignal) =>
    apiRequest<ApiSchema<"AdminProductPage">>({ method: "GET", url: collection, params: { ...params, is_box: false }, signal }),
  get: getProduct,
  create: (data: ProductInput) => apiRequest<Product>({ method: "POST", url: collection, data }),

  async update(id: string, data: ProductInput, updatedAt?: string) {
    const current = await getProduct(id)
    if (updatedAt && current.updated_at !== updatedAt) throw new ApiError("conflict", { message: L.staleRecord })
    return update(id, data)
  },

  async changeStatus(id: string, status: ProductStatus) {
    const current = await getProduct(id)
    if (current.status === status) return current
    return update(id, { ...toProductInput(current), status })
  },

  async uploadImage(file: File) {
    const data = new FormData()
    data.append("file", file)
    const result = await apiRequest<ApiSchema<"MediaUploadResult">>({ method: "POST", url: "/admin/uploads/images", data })
    return result.url
  },

  async saveImage(id: string, url: string, replacedId?: string) {
    const product = await getProduct(id)
    const existing = product.images.find((image) => image.image_url === url && image.id !== replacedId)
    if (product.images.find((image) => image.id === replacedId)?.image_url === url) return

    // A previous attempt can have attached the new URL before failing to remove the old one.
    if (!existing) {
      await apiRequest<ProductImage>({ method: "POST", url: images(id), data: { image_url: url } })
    }
    if (replacedId && product.images.some((image) => image.id === replacedId)) {
      try {
        await removeImage(id, replacedId)
      } catch (error) {
        const apiError = toApiError(error)
        if (apiError.kind !== "not_found") {
          throw new ApiError(apiError.kind, { message: L.images.partialReplace, code: apiError.code, status: apiError.status })
        }
      }
    }
  },

  async deleteImage(id: string, imageId: string) {
    const product = await getProduct(id)
    if (product.images.some((image) => image.id === imageId)) await removeImage(id, imageId)
  },
}
