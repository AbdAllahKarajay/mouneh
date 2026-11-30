/**
 * @service taxonomyApi
 * @feature taxonomy
 * @purpose Categories and seasons: list, create, update (Swagger /admin/categories, /admin/seasons).
 * @data CategoryAdmin[] / SeasonAdmin[] (plain arrays, not paginated — §12 Q10), mapped to models.
 * @rules - No UI logic. Reads need products.view or products.create_edit; writes need
 *          products.create_edit (the Backend enforces it). No delete endpoint exists.
 *        - Uniqueness (409) and field errors (422) come from the Backend as ApiError.
 * @uses apiRequest
 * @preview TODO: Replace with real API integration — while VITE_PREVIEW_DATA is on (dev only)
 *          the raw transport comes from src/preview/ (reads only).
 * @used-by useTaxonomy, CategoryFormDialog, SeasonFormDialog
 */
import type {
  Category,
  CategoryInput,
  RawCategory,
  RawSeason,
  Season,
  SeasonInput,
} from "@/features/taxonomy/types/taxonomy.types"
import { taxonomyPreviewTransport } from "@/preview/sources/taxonomy.preview"
import { PREVIEW_DATA_ENABLED } from "@/preview/preview-mode"
import { apiRequest } from "@/shared/lib/api/api-client"

const id = (value: string) => encodeURIComponent(value)

const TAXONOMY_ENDPOINTS = {
  categories: "/admin/categories",
  category: (categoryId: string) => `/admin/categories/${id(categoryId)}`,
  seasons: "/admin/seasons",
  season: (seasonId: string) => `/admin/seasons/${id(seasonId)}`,
} as const

const taxonomyHttpTransport = {
  categories: (signal?: AbortSignal) =>
    apiRequest<RawCategory[]>({ method: "GET", url: TAXONOMY_ENDPOINTS.categories, signal }),
  createCategory: (body: CategoryInput) =>
    apiRequest<RawCategory>({ method: "POST", url: TAXONOMY_ENDPOINTS.categories, data: body }),
  updateCategory: (categoryId: string, body: CategoryInput) =>
    apiRequest<RawCategory>({ method: "PUT", url: TAXONOMY_ENDPOINTS.category(categoryId), data: body }),
  seasons: (signal?: AbortSignal) => apiRequest<RawSeason[]>({ method: "GET", url: TAXONOMY_ENDPOINTS.seasons, signal }),
  createSeason: (body: SeasonInput) =>
    apiRequest<RawSeason>({ method: "POST", url: TAXONOMY_ENDPOINTS.seasons, data: body }),
  updateSeason: (seasonId: string, body: SeasonInput) =>
    apiRequest<RawSeason>({ method: "PUT", url: TAXONOMY_ENDPOINTS.season(seasonId), data: body }),
}

export type TaxonomyTransport = typeof taxonomyHttpTransport

// TODO: Replace with real API integration — the preview branch is dev-only (src/preview/).
const transport: TaxonomyTransport = PREVIEW_DATA_ENABLED ? taxonomyPreviewTransport : taxonomyHttpTransport

const toCategory = (raw: RawCategory): Category => ({
  id: raw.id,
  name: raw.name,
  status: raw.status,
  allows_shipping: raw.allows_shipping,
})
const toSeason = (raw: RawSeason): Season => ({
  id: raw.id,
  name: raw.name,
  start_date: raw.start_date,
  end_date: raw.end_date,
  status: raw.status,
})

export const taxonomyApi = {
  async categories(signal?: AbortSignal) {
    return (await transport.categories(signal)).map(toCategory)
  },
  async saveCategory(categoryId: string | null, body: CategoryInput) {
    return toCategory(await (categoryId ? transport.updateCategory(categoryId, body) : transport.createCategory(body)))
  },
  async seasons(signal?: AbortSignal) {
    return (await transport.seasons(signal)).map(toSeason)
  },
  async saveSeason(seasonId: string | null, body: SeasonInput) {
    return toSeason(await (seasonId ? transport.updateSeason(seasonId, body) : transport.createSeason(body)))
  },
}
