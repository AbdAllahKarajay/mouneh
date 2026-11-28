/**
 * @service shippingApi
 * @feature delivery-shipping
 * @purpose International shipping: countries (with fee) and shipping companies.
 * @data Uses ShippingCountry / ShippingCompany contracts (PROPOSED). Company fields are minimal (Q13).
 * @rules No UI logic. Fees are Backend values.
 * @uses apiRequest, DELIVERY_SHIPPING_ENDPOINTS
 * @preview TODO: Replace with real API integration — while VITE_PREVIEW_DATA is on (dev only)
 *          the preview source in src/preview/ is used instead (src/preview/README.md).
 * @used-by DeliveryShippingPage (via ManagedListSection)
 */
import { DELIVERY_SHIPPING_ENDPOINTS as E } from "@/features/delivery-shipping/api/delivery-shipping.endpoints"
import type {
  SetActiveRequest,
  ShippingCompaniesResponse,
  ShippingCompany,
  ShippingCompanyInput,
  ShippingCountriesQuery,
  ShippingCountriesResponse,
  ShippingCountry,
  ShippingCountryInput,
} from "@/features/delivery-shipping/types/delivery-shipping.types"
import { shippingPreviewApi } from "@/preview/sources/delivery-shipping.preview"
import { PREVIEW_DATA_ENABLED } from "@/preview/preview-mode"
import { apiRequest } from "@/shared/lib/api/api-client"
import type { PaginationParams } from "@/shared/types/pagination"

const shippingHttpApi = {
  listCountries(query: ShippingCountriesQuery, signal?: AbortSignal) {
    return apiRequest<ShippingCountriesResponse>({ method: "GET", url: E.countries, params: query, signal })
  },
  createCountry(input: ShippingCountryInput) {
    return apiRequest<ShippingCountry>({ method: "POST", url: E.countries, data: input })
  },
  updateCountry(countryId: string, input: ShippingCountryInput) {
    return apiRequest<ShippingCountry>({ method: "PUT", url: E.country(countryId), data: input })
  },
  setCountryActive(countryId: string, body: SetActiveRequest) {
    return apiRequest<ShippingCountry>({ method: "PATCH", url: E.countryActive(countryId), data: body })
  },

  listCompanies(query: PaginationParams & { search?: string }, signal?: AbortSignal) {
    return apiRequest<ShippingCompaniesResponse>({ method: "GET", url: E.companies, params: query, signal })
  },
  createCompany(input: ShippingCompanyInput) {
    return apiRequest<ShippingCompany>({ method: "POST", url: E.companies, data: input })
  },
  updateCompany(companyId: string, input: ShippingCompanyInput) {
    return apiRequest<ShippingCompany>({ method: "PUT", url: E.company(companyId), data: input })
  },
  setCompanyActive(companyId: string, body: SetActiveRequest) {
    return apiRequest<ShippingCompany>({ method: "PATCH", url: E.companyActive(companyId), data: body })
  },
}

export type ShippingApi = typeof shippingHttpApi

// TODO: Replace with real API integration — the preview branch is dev-only (src/preview/).
export const shippingApi: ShippingApi = PREVIEW_DATA_ENABLED ? shippingPreviewApi : shippingHttpApi
