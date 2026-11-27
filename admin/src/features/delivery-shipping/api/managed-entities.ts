/**
 * @config managed entity adapters
 * @feature delivery-shipping
 * @purpose Adapts deliveryApi / shippingApi to the common ManagedEntityApi shape.
 * @rules Module-level (stable references) so list fetchers do not re-run on each render.
 *        Fee is sent only for zones and countries.
 * @used-by DeliveryShippingPage
 */
import { deliveryApi } from "@/features/delivery-shipping/api/delivery.api"
import { shippingApi } from "@/features/delivery-shipping/api/shipping.api"
import type {
  DeliveryZone,
  ShippingCompany,
  ShippingCountry,
} from "@/features/delivery-shipping/types/delivery-shipping.types"
import type { ManagedEntityApi, ManagedEntityInput } from "@/features/delivery-shipping/types/managed-entity.types"

const withFee = (input: ManagedEntityInput) => ({ name: input.name, active: input.active, fee: input.fee ?? 0 })
const withoutFee = (input: ManagedEntityInput) => ({ name: input.name, active: input.active })

export const zonesEntityApi: ManagedEntityApi<DeliveryZone> = {
  list: (query, signal) => deliveryApi.listZones(query, signal),
  create: (input) => deliveryApi.createZone(withFee(input)),
  update: (id, input) => deliveryApi.updateZone(id, withFee(input)),
  setActive: (id, body) => deliveryApi.setZoneActive(id, body),
}

export const countriesEntityApi: ManagedEntityApi<ShippingCountry> = {
  list: (query, signal) => shippingApi.listCountries(query, signal),
  create: (input) => shippingApi.createCountry(withFee(input)),
  update: (id, input) => shippingApi.updateCountry(id, withFee(input)),
  setActive: (id, body) => shippingApi.setCountryActive(id, body),
}

export const companiesEntityApi: ManagedEntityApi<ShippingCompany> = {
  list: (query, signal) => shippingApi.listCompanies(query, signal),
  create: (input) => shippingApi.createCompany(withoutFee(input)),
  update: (id, input) => shippingApi.updateCompany(id, withoutFee(input)),
  setActive: (id, body) => shippingApi.setCompanyActive(id, body),
}
