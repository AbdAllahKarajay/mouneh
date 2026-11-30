/**
 * @types taxonomy
 * @feature taxonomy
 * @purpose Category and season models and request bodies (Swagger CategoryAdmin, SeasonAdmin,
 *          CategoryInput, SeasonInput).
 * @rules - Category status: active | hidden; `allows_shipping` says whether its products may ship.
 *        - Season status (upcoming | active | ended) is computed by the Backend from the dates
 *          and is read-only.
 *        - No delete in the Swagger (§12 Q10).
 * @spec concept.md §18 (التصنيفات والمواسم) · swagger /admin/categories, /admin/seasons
 * @used-by taxonomy.api.ts, taxonomy pages and dialogs, taxonomy preview source
 */
import type { ApiSchema } from "@/shared/types/api"

export type RawCategory = ApiSchema<"CategoryAdmin">
export type RawSeason = ApiSchema<"SeasonAdmin">

export type CategoryStatus = ApiSchema<"CategoryStatus">
export type SeasonStatus = ApiSchema<"SeasonStatus">

export type Category = {
  id: string
  name: string
  status: CategoryStatus
  /** Products of this category may be sold for international shipping (Swagger v3.1.0). */
  allows_shipping: boolean
}

export type Season = {
  id: string
  name: string
  start_date: string
  end_date: string
  status: SeasonStatus
}

export type CategoryInput = ApiSchema<"CategoryInput">
export type SeasonInput = ApiSchema<"SeasonInput">
