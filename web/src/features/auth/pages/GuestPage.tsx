/**
 * @page GuestPage
 * @feature auth
 * @purpose What a visitor sees on /account* and /notifications instead of a silent jump to the login form: why an account
 *          helps, «تسجيل الدخول», «إنشاء حساب», and a way back to browsing.
 * @rules - The URL does not change; both buttons carry it as ?redirect=, so the customer returns to the page they asked for.
 *        - No data is requested here. Not designed in Figma: built from the account cards, icon circle and buttons.
 *        - Checkout keeps going straight to login (the visitor already chose to buy).
 *        - After the server ended the session (sessionExpired), an orange notice above says why.
 * @used-by router (RequireAuth guest)
 * @spec concept §3.8, §3.9
 */
import "@/shared/styles/b-tokens.css"
import { Bell, CalendarClock, MapPin, Package, PackageCheck, ShoppingBag, User, type LucideIcon } from "lucide-react"
import { useState } from "react"
import { Link, useLocation } from "react-router-dom"
import { Container } from "@/components/shared/Container"
import { cn } from "@/lib/utils"
import { AUTH_PATHS, sessionExpired, withReturnTo } from "@/shared/auth"
import { Notice } from "@/shared/ui/Notice"
import { AUTH_LABELS } from "../labels"

const L = AUTH_LABELS.guest

const VIEWS: Record<"account" | "notifications", { icon: LucideIcon; benefits: LucideIcon[] }> = {
  account: { icon: User, benefits: [ShoppingBag, MapPin, Package] },
  notifications: { icon: Bell, benefits: [ShoppingBag, CalendarClock, PackageCheck] },
}

const button =
  "grid h-[50px] w-full place-items-center rounded-[10px] border border-brand-burgundy px-6 text-lg leading-none font-light outline-none transition-colors focus-visible:ring-2 focus-visible:ring-brand-orange focus-visible:ring-offset-2"

export function GuestPage() {
  const { pathname, search } = useLocation()
  const view = pathname.startsWith("/notifications") ? "notifications" : "account"
  const { icon: Icon, benefits } = VIEWS[view]
  const text = L[view]
  const target = pathname + search
  const [expired] = useState(sessionExpired)

  return (
    <div className="min-h-[calc(100svh-511px)] bg-(--b-surface) py-8 lg:py-14">
      <Container className="max-w-[640px]">
        <section
          aria-labelledby="guest-title"
          className="flex flex-col items-center rounded-[22px] border border-(--b-stroke) bg-brand-cream px-5 py-8 text-center sm:px-12 sm:py-11"
        >
          {expired && (
            <Notice tone="orange" className="mb-6 w-full text-start text-sm" role="status">
              {AUTH_LABELS.login.expired}
            </Notice>
          )}
          <span className="grid size-[88px] place-items-center rounded-full bg-brand-sand text-brand-burgundy">
            <Icon className="size-9" strokeWidth={1.5} aria-hidden="true" />
          </span>
          <h1 id="guest-title" className="mt-5 text-[26px] leading-tight font-bold text-brand-burgundy sm:text-[30px]">
            {text.title}
          </h1>
          <p className="mt-2.5 text-base leading-relaxed font-light text-(--b-text-soft) sm:text-lg">{text.description}</p>

          <ul className="mt-6 flex w-full flex-col gap-2.5">
            {text.benefits.map((benefit, index) => {
              const BenefitIcon = benefits[index]
              return (
                <li key={benefit} className="flex items-center gap-3.5 rounded-[14px] border border-(--b-stroke) bg-(--b-surface) px-4 py-3 text-start">
                  <BenefitIcon className="size-[22px] shrink-0 text-brand-olive" strokeWidth={1.6} aria-hidden="true" />
                  <span className="text-base leading-snug font-light">{benefit}</span>
                </li>
              )
            })}
          </ul>

          <div className="mt-7 grid w-full gap-3 sm:grid-cols-2">
            <Link to={withReturnTo(AUTH_PATHS.login, target)} className={cn(button, "bg-brand-burgundy text-(--b-on-primary) hover:opacity-90")}>
              {L.login}
            </Link>
            <Link to={withReturnTo(AUTH_PATHS.register, target)} className={cn(button, "text-brand-burgundy hover:bg-brand-burgundy/5")}>
              {L.register}
            </Link>
          </div>
          <Link
            to="/products"
            className="mt-5 rounded-sm text-base leading-none font-light text-(--b-text-subtle) underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-brand-orange"
          >
            {L.browse}
          </Link>
        </section>
      </Container>
    </div>
  )
}
