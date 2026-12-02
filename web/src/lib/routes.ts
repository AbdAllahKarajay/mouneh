export const ROUTES = {
  home: "/",
  subscriptions: "/subscriptions",
  subscriptionPlan: (id: string) => `/subscriptions/${id}`,
  subscriptionCheckout: (id: string) => `/subscriptions/${id}/checkout`,
  subscriptionPayment: (id: string) => `/subscriptions/${id}/payment`,
  product: (id: string) => `/products/${id}`,
  grandma: (id: string) => `/grandmas/${id}`,
  box: (id: string) => `/products/boxes/${id}`,
} as const
