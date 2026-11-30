/**
 * @source taxonomyPreviewTransport
 * @feature preview (TEMPORARY)
 * @purpose A few categories and seasons in the raw Swagger shape for the categories & seasons screen.
 * @rules - TODO: Replace with real API integration (delete with src/preview/).
 *        - Reads only; create / update fail with "not available in preview".
 * @used-by features/taxonomy/api/taxonomy.api.ts (only when PREVIEW_DATA_ENABLED)
 */
import type { TaxonomyTransport } from "@/features/taxonomy/api/taxonomy.api"
import { PREVIEW_CATEGORIES as CATEGORIES, PREVIEW_SEASONS as SEASONS } from "@/preview/data/taxonomy.data"
import { previewDelay, previewUnavailable } from "@/preview/preview-helpers"

export const taxonomyPreviewTransport: TaxonomyTransport = {
  categories: (signal) => previewDelay(CATEGORIES, signal),
  createCategory: () => previewUnavailable(),
  updateCategory: () => previewUnavailable(),
  seasons: (signal) => previewDelay(SEASONS, signal),
  createSeason: () => previewUnavailable(),
  updateSeason: () => previewUnavailable(),
}
