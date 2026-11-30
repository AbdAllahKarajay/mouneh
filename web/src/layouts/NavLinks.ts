export type NavLinkItem = {
  to: string
  label: string
  end?: boolean
}

export const NAV_LINKS: readonly NavLinkItem[] = [
  { to: "/", label: "الرئيسية", end: true },
  { to: "/products", label: "المنتجات" },
  { to: "/grandmas", label: "جداتنا" },
  { to: "/subscriptions", label: "الاشتراكات" },
]

export const PROMO_NAV_LINKS = [
  { to: "/#shipping-banner-title", label: "الشحن الخارجي" },
  { to: "/#events-banner-title", label: "مناسبات" },
] as const

export const BOXES_LINK = { to: "/products?category=boxes", label: "الصناديق" }
