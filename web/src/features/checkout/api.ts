import { request, type Body, type Query } from "@/api/contract"
import { createOrder, getMyOrder } from "@/features/orders/api"
import { createPayment, getPayment } from "@/features/payments/api"
import { getGrandmaResource } from "@/features/grandmas/api"
import type { Id } from "@/shared/types/api"

export function getPublicSettings(signal?: AbortSignal) {
  return request<"getPublicSettings">("get", "/settings/public", { signal })
}

export function listDeliveryZones(signal?: AbortSignal) {
  return request<"listDeliveryZones">("get", "/delivery-zones", { signal })
}

export function listShippingCountries(signal?: AbortSignal) {
  return request<"listShippingCountries">("get", "/shipping-countries", { signal })
}

/** Active shipping cities of one country (contract 3.6.0). Unknown or inactive country: 404 SHIPPING_COUNTRY_NOT_FOUND. */
export function listShippingCities(countryId: Id, signal?: AbortSignal) {
  return request<"listShippingCountryCities">("get", `/shipping-countries/${encodeURIComponent(countryId)}/cities`, { signal })
}

export function listPaymentMethods(signal?: AbortSignal) {
  return request<"listPaymentMethods">("get", "/payment-methods", { signal })
}

export function getDeliveryAvailability(params: Query<"getDeliveryAvailability">, signal?: AbortSignal) {
  return request<"getDeliveryAvailability">("get", "/delivery/availability", { params, signal })
}

export async function getCartDeliveryAvailability(productIds: string[], signal?: AbortSignal) {
  const first = getDeliveryAvailability({ product_ids: productIds.slice(0, 50) }, signal)
  if (productIds.length <= 50) return first

  // Delivery eligibility differs by the longest product lead time.
  const other = getDeliveryAvailability({ product_ids: productIds.slice(50, 100) }, signal)
  const [a, b] = await Promise.all([first, other])
  return a.min_date >= b.min_date ? a : b
}

export const getGrandma = getGrandmaResource

export function previewOrder(data: Body<"previewOrder">) {
  return request<"previewOrder">("post", "/orders/preview", { data, authenticated: true })
}

export const checkoutApi = {
  countries: listShippingCountries,
  shippingCities: listShippingCities,
  paymentMethods: listPaymentMethods,
  availability: getCartDeliveryAvailability,
  grandma: getGrandma,
  preview: previewOrder,
  createOrder,
  startPayment: (orderId: Id, paymentMethodId: Id) =>
    createPayment({ order_id: orderId, payment_method_id: paymentMethodId }),
  payment: getPayment,
  order: getMyOrder,
}
