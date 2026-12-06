export const ROUTES = {
  home: "/",
  about: "/about",
  grandmas: "/grandmas",
  shipping: "/shipping",
  subscriptions: "/subscriptions",
  subscriptionPlan: (id: string) => `/subscriptions/${id}`,
  subscriptionCheckout: (id: string) => `/subscriptions/${id}/checkout`,
  subscriptionPayment: (id: string, subscriptionId?: string) =>
    `/subscriptions/${id}/payment` + (subscriptionId ? "?subscription_id=" + encodeURIComponent(subscriptionId) : ""),
  product: (id: string) => `/products/${id}`,
  boxes: "/products?is_box=true",
  grandma: (id: string) => `/grandmas/${id}`,
  box: (id: string) => `/products/boxes/${id}`,
} as const
