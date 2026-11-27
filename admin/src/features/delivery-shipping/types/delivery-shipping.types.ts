/**
 * @types delivery-shipping
 * @feature delivery-shipping
 * @purpose Local delivery zones, shipping countries and shipping companies + their requests.
 * @rules DeliveryZone / ShippingCountry core fields come from concept.md §16.
 *        Shipping company fields are minimal (§15 Q13 open). Delivery days, periods,
 *        holidays and minimum preparation time are NOT typed until their contract exists
 *        (§15 Q12). Fees are Backend values (MoneyAmount, format pending).
 * @spec concept.md §9, §16 · docs/api-contracts/delivery-shipping.md
 * @used-by delivery-shipping API services and pages (ADM-12)
 */
import type { ID, MoneyAmount } from "@/shared/types/common"
import type { PaginatedResponse, PaginationParams } from "@/shared/types/pagination"

// ── Local delivery ─────────────────────────────────────────────────────────

export type DeliveryZone = {
  /** PROVISIONAL */
  id: ID
  name: string
  fee: MoneyAmount
  active: boolean
}

export type DeliveryZoneInput = {
  name: string
  fee: MoneyAmount
  active: boolean
}

export type DeliveryZonesQuery = PaginationParams & { search?: string; active?: boolean }
export type DeliveryZonesResponse = PaginatedResponse<DeliveryZone>

// ── International shipping ─────────────────────────────────────────────────

export type ShippingCountry = {
  /** PROVISIONAL */
  id: ID
  name: string
  fee: MoneyAmount
  active: boolean
}

export type ShippingCountryInput = {
  name: string
  fee: MoneyAmount
  active: boolean
}

export type ShippingCountriesQuery = PaginationParams & { search?: string; active?: boolean }
export type ShippingCountriesResponse = PaginatedResponse<ShippingCountry>

/** PENDING (§15 Q13): contact details and other fields not assumed. */
export type ShippingCompany = {
  id: ID
  name: string
  active: boolean
}

export type ShippingCompanyInput = {
  name: string
  active: boolean
}

export type ShippingCompaniesResponse = PaginatedResponse<ShippingCompany>

/** Activate / deactivate any of the entities above. */
export type SetActiveRequest = {
  active: boolean
}
