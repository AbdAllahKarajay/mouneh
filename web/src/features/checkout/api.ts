/**
 * @service checkoutApi
 * @feature checkout
 * @purpose Calls to the endpoints the checkout needs. Shapes are exactly the Swagger types; no UI logic.
 * @rules preview never sends payment_method_id; product_ids is sent as repeated params (explode).
 * @used-by hooks/queries, useCheckout, usePlacedOrder
 * @spec swagger /delivery/availability, /shipping-countries, /payment-methods,
 *       /orders/preview, /orders, /payments, /payments/{paymentId}
 */
import { apiRequest } from "@/shared/api"
import type {
  CheckoutRequest,
  CreateOrderRequest,
  DeliveryAvailability,
  Id,
  Order,
  OrderPreview,
  PaymentInitiation,
  PaymentMethod,
  PaymentTransaction,
  ShippingCountry,
} from "@/shared/types/api"

export const checkoutApi = {
  countries: (signal?: AbortSignal) => apiRequest<ShippingCountry[]>({ url: "/shipping-countries", signal }),
  paymentMethods: (signal?: AbortSignal) => apiRequest<PaymentMethod[]>({ url: "/payment-methods", signal }),
  availability: (productIds: Id[], signal?: AbortSignal) =>
    apiRequest<DeliveryAvailability>({
      url: "/delivery/availability",
      params: { product_ids: productIds },
      paramsSerializer: { indexes: null },
      signal,
    }),
  preview: (body: CheckoutRequest) => apiRequest<OrderPreview>({ method: "POST", url: "/orders/preview", data: body }),
  createOrder: (body: CreateOrderRequest) => apiRequest<Order>({ method: "POST", url: "/orders", data: body }),
  startPayment: (orderId: Id, paymentMethodId: Id) =>
    apiRequest<PaymentInitiation>({
      method: "POST",
      url: "/payments",
      data: { order_id: orderId, payment_method_id: paymentMethodId },
    }),
  payment: (paymentId: Id, signal?: AbortSignal) =>
    apiRequest<PaymentTransaction>({ url: `/payments/${paymentId}`, signal }),
  order: (orderId: Id) => apiRequest<Order>({ url: `/orders/${orderId}` }),
}
