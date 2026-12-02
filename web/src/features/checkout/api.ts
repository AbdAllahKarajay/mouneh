/**
 * @service checkoutApi
 * @feature checkout
 * @purpose Calls to the endpoints the checkout needs. Shapes are exactly the Swagger types; no UI logic.
 * @rules preview never sends payment_method_id; product_ids is sent as repeated params (explode).
 * @used-by hooks/queries, useCheckout, usePlacedOrder
 * @spec swagger /me/addresses, /delivery-zones, /delivery/availability, /shipping-countries, /payment-methods,
 *       /orders/preview, /orders, /payments, /payments/{paymentId}
 */
import { apiRequest } from "@/shared/api"
import type {
  Address,
  AddressInput,
  CheckoutRequest,
  CreateOrderRequest,
  DeliveryAvailability,
  DeliveryZone,
  Id,
  Order,
  OrderPreview,
  PaymentInitiation,
  PaymentMethod,
  PaymentTransaction,
  ShippingCountry,
} from "@/shared/types/api"

export const checkoutApi = {
  addresses: () => apiRequest<Address[]>({ url: "/me/addresses" }),
  addAddress: (body: AddressInput) => apiRequest<Address>({ method: "POST", url: "/me/addresses", data: body }),
  zones: () => apiRequest<DeliveryZone[]>({ url: "/delivery-zones" }),
  countries: () => apiRequest<ShippingCountry[]>({ url: "/shipping-countries" }),
  paymentMethods: () => apiRequest<PaymentMethod[]>({ url: "/payment-methods" }),
  availability: (productIds: Id[]) =>
    apiRequest<DeliveryAvailability>({
      url: "/delivery/availability",
      params: { product_ids: productIds },
      paramsSerializer: { indexes: null },
    }),
  preview: (body: CheckoutRequest) => apiRequest<OrderPreview>({ method: "POST", url: "/orders/preview", data: body }),
  createOrder: (body: CreateOrderRequest) => apiRequest<Order>({ method: "POST", url: "/orders", data: body }),
  startPayment: (orderId: Id, paymentMethodId: Id) =>
    apiRequest<PaymentInitiation>({
      method: "POST",
      url: "/payments",
      data: { order_id: orderId, payment_method_id: paymentMethodId },
    }),
  payment: (paymentId: Id) => apiRequest<PaymentTransaction>({ url: `/payments/${paymentId}` }),
}
