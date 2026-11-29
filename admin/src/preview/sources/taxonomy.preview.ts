/**
 * @source taxonomyPreviewTransport
 * @feature preview (TEMPORARY)
 * @purpose A few categories and seasons in the raw Swagger shape for the categories & seasons screen.
 * @rules - TODO: Replace with real API integration (delete with src/preview/).
 *        - Reads only; create / update fail with "not available in preview".
 *        - Season status is fixed here as the Backend would compute it for 2026-11-30.
 * @used-by features/taxonomy/api/taxonomy.api.ts (only when PREVIEW_DATA_ENABLED)
 */
import type { TaxonomyTransport } from "@/features/taxonomy/api/taxonomy.api"
import type { RawCategory, RawSeason } from "@/features/taxonomy/types/taxonomy.types"
import { previewDelay, previewUnavailable } from "@/preview/preview-helpers"

const CATEGORIES: RawCategory[] = [
  { id: "1", name: "طبخات", status: "active" },
  { id: "2", name: "مونة", status: "active" },
  { id: "3", name: "صناديق", status: "active" },
  { id: "4", name: "حلويات العيد", status: "hidden" },
]

const SEASONS: RawSeason[] = [
  { id: "1", name: "مونة الشتاء", start_date: "2026-11-01", end_date: "2027-02-28", status: "active" },
  { id: "2", name: "رمضان", start_date: "2027-02-08", end_date: "2027-03-09", status: "upcoming" },
  { id: "3", name: "موسم الزيتون", start_date: "2026-10-01", end_date: "2026-11-15", status: "ended" },
]

export const taxonomyPreviewTransport: TaxonomyTransport = {
  categories: (signal) => previewDelay(CATEGORIES, signal),
  createCategory: () => previewUnavailable(),
  updateCategory: () => previewUnavailable(),
  seasons: (signal) => previewDelay(SEASONS, signal),
  createSeason: () => previewUnavailable(),
  updateSeason: () => previewUnavailable(),
}
