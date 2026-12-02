/**
 * @service taxonomyApi
 * @feature taxonomy
 * @purpose Create / update categories and seasons (Swagger /admin/categories, /admin/seasons).
 *          The lists are shared reference data (shared/lib/reference).
 * @rules - No UI logic. Writes need products.create_edit (the Backend enforces it). No delete.
 *        - Uniqueness (409) and field errors (422) come from the Backend as ApiError.
 * @uses apiRequest
 * @used-by useTaxonomy
 */
import type { CategoryInput, SeasonInput } from "@/features/taxonomy/types/taxonomy.types"
import { apiRequest } from "@/shared/lib/api/api-client"

const CATEGORIES = "/admin/categories"
const SEASONS = "/admin/seasons"
const item = (base: string, id: string) => `${base}/${encodeURIComponent(id)}`

async function save(base: string, id: string | null, data: CategoryInput | SeasonInput): Promise<void> {
  await apiRequest<unknown>(id ? { method: "PUT", url: item(base, id), data } : { method: "POST", url: base, data })
}

export const taxonomyApi = {
  saveCategory: (id: string | null, body: CategoryInput) => save(CATEGORIES, id, body),
  saveSeason: (id: string | null, body: SeasonInput) => save(SEASONS, id, body),
}
