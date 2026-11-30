/**
 * @data PREVIEW_CATEGORIES, PREVIEW_SEASONS
 * @feature preview (TEMPORARY)
 * @purpose A few categories and seasons in the raw Swagger shape (CategoryAdmin, SeasonAdmin).
 * @rules TODO: Replace with real API integration (delete with src/preview/).
 *        Season status is fixed here as the Backend would compute it for 2026-11-30.
 * @used-by taxonomy.preview.ts, boxes.preview.ts
 */
import type { ApiSchema } from "@/shared/types/api"

export const PREVIEW_CATEGORIES: ApiSchema<"CategoryAdmin">[] = [
  { id: "1", name: "طبخات", status: "active", allows_shipping: false },
  { id: "2", name: "مونة", status: "active", allows_shipping: true },
  { id: "3", name: "صناديق", status: "active", allows_shipping: true },
  { id: "4", name: "حلويات العيد", status: "hidden", allows_shipping: false },
]

export const PREVIEW_SEASONS: ApiSchema<"SeasonAdmin">[] = [
  { id: "1", name: "مونة الشتاء", start_date: "2026-11-01", end_date: "2027-02-28", status: "active" },
  { id: "2", name: "رمضان", start_date: "2027-02-08", end_date: "2027-03-09", status: "upcoming" },
  { id: "3", name: "موسم الزيتون", start_date: "2026-10-01", end_date: "2026-11-15", status: "ended" },
]
