/**
 * @config DELIVERY_SHIPPING_ENDPOINTS
 * @feature delivery-shipping
 * @purpose Delivery zones, shipping countries and shipping companies endpoint paths.
 * @rules PROPOSED, not confirmed by the Backend (docs/api-contracts/delivery-shipping.md).
 *        Change paths here only.
 * @used-by delivery.api.ts, shipping.api.ts
 */
const id = (value: string) => encodeURIComponent(value)

export const DELIVERY_SHIPPING_ENDPOINTS = {
  zones: "/admin/delivery-zones",
  zone: (zoneId: string) => `/admin/delivery-zones/${id(zoneId)}`,
  zoneActive: (zoneId: string) => `/admin/delivery-zones/${id(zoneId)}/active`,

  countries: "/admin/shipping-countries",
  country: (countryId: string) => `/admin/shipping-countries/${id(countryId)}`,
  countryActive: (countryId: string) => `/admin/shipping-countries/${id(countryId)}/active`,

  companies: "/admin/shipping-companies",
  company: (companyId: string) => `/admin/shipping-companies/${id(companyId)}`,
  companyActive: (companyId: string) => `/admin/shipping-companies/${id(companyId)}/active`,
} as const
