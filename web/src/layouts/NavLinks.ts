import { ROUTES } from "@/lib/routes"

export const navLinkTypography = "font-sans text-xl leading-none tracking-normal"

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

export const BOXES_LINK = { to: ROUTES.boxes, label: "الصناديق" }

export const MENU_LINKS: readonly NavLinkItem[] = [
  ...NAV_LINKS,
  { to: ROUTES.shipping, label: "الشحن الخارجي" },
  { to: "/events", label: "المناسبات" },
]
