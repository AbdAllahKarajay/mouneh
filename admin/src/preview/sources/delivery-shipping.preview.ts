/**
 * @source deliveryPreviewApi, shippingPreviewApi
 * @feature preview (TEMPORARY)
 * @purpose Serve preview zones, countries and companies through the real service interfaces.
 * @rules TODO: Replace with real API integration (delete with src/preview/).
 *        Read only — create / edit / activate fail with "not available in preview".
 * @used-by features/delivery-shipping/api/{delivery,shipping}.api.ts (only when PREVIEW_DATA_ENABLED)
 */
import type { DeliveryApi } from "@/features/delivery-shipping/api/delivery.api"
import type { ShippingApi } from "@/features/delivery-shipping/api/shipping.api"
import { PREVIEW_COMPANIES, PREVIEW_COUNTRIES, PREVIEW_ZONES } from "@/preview/data/settings.data"
import { paginate, previewDelay, previewUnavailable } from "@/preview/preview-helpers"

export const deliveryPreviewApi: DeliveryApi = {
  listZones: (query, signal) => previewDelay(paginate(PREVIEW_ZONES, query.page, query.limit), signal),
  createZone: () => previewUnavailable(),
  updateZone: () => previewUnavailable(),
  setZoneActive: () => previewUnavailable(),
}

export const shippingPreviewApi: ShippingApi = {
  listCountries: (query, signal) => previewDelay(paginate(PREVIEW_COUNTRIES, query.page, query.limit), signal),
  createCountry: () => previewUnavailable(),
  updateCountry: () => previewUnavailable(),
  setCountryActive: () => previewUnavailable(),
  listCompanies: (query, signal) => previewDelay(paginate(PREVIEW_COMPANIES, query.page, query.limit), signal),
  createCompany: () => previewUnavailable(),
  updateCompany: () => previewUnavailable(),
  setCompanyActive: () => previewUnavailable(),
}
