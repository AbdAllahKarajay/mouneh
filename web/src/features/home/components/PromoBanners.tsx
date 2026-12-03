import { useEffect } from "react"
import { Link, useLocation } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Container } from "@/components/shared/Container"
import { SectionTitle } from "@/components/shared/SectionTitle"
import { ASSETS } from "@/lib/assets"
import { cn } from "@/lib/utils"
import { EVENTS_BANNER, SHIPPING_BANNER } from "../data"

function BannerCopy({
  banner,
  titleId,
  theme,
}: {
  banner: typeof SHIPPING_BANNER | typeof EVENTS_BANNER
  titleId: string
  theme: "shipping" | "events"
}) {
  const isShipping = theme === "shipping"

  return (
    <div className="w-full min-w-0 max-w-[369.23px] text-start">
      <span className="inline-flex min-h-8 min-w-40 items-center justify-center rounded-lg bg-brand-orange px-3 py-1 text-xl leading-none font-normal text-brand-ink">
        {banner.badge}
      </span>
      <SectionTitle
        as="h3"
        id={titleId}
        className={cn("mt-8 scroll-mt-28", isShipping && "text-brand-cream")}
      >
        {banner.title}
      </SectionTitle>
      <p className={cn("mt-6 text-[22.15px] leading-none font-light xl:mt-[35px]", isShipping ? "text-brand-cream" : "text-[#5c473e]")}>
        {banner.description}
      </p>
      <Button
        asChild
        className={cn(
          "mt-6 h-[45.23px] w-[168px] rounded-lg border-0 px-[22.15px] py-[11.08px] text-[18.46px]! leading-none! font-light!",
          isShipping
            ? "bg-brand-cream text-brand-ink hover:bg-brand-sand"
            : "bg-brand-burgundy text-brand-cream hover:bg-brand-burgundy/90"
        )}
      >
        <Link to={banner.href}>{banner.buttonLabel}</Link>
      </Button>
    </div>
  )
}

function ShippingBanner() {
  return (
    <article
      aria-labelledby="shipping-banner-title"
      className="flex flex-col items-center gap-6 rounded-2xl bg-brand-burgundy px-6 py-8 sm:flex-row sm:justify-between xl:min-h-[311px] xl:gap-[25.85px] xl:px-[26.77px] xl:py-10"
    >
      <BannerCopy banner={SHIPPING_BANNER} titleId="shipping-banner-title" theme="shipping" />

      {/* خريطة الشحن: النقاط داخل دائرة، والمسارات والمدن فوقها بدون قص */}
      <div
        aria-hidden="true"
        className="relative aspect-square w-40 shrink-0 sm:w-[35%] sm:max-w-[212.31px]"
      >
        <div className="absolute inset-0 overflow-hidden bg-white/10 [clip-path:circle(50%)]">
          <img
            src={ASSETS.shippingDots}
            alt=""
            loading="lazy"
            className="size-full object-cover"
          />
        </div>
        <img
          src={ASSETS.shippingRoutes}
          alt=""
          loading="lazy"
          className="absolute inset-0 size-full object-contain"
        />
      </div>
    </article>
  )
}

function EventsBanner() {
  return (
    <article
      aria-labelledby="events-banner-title"
      className="flex flex-col items-center gap-6 rounded-2xl border border-brand-burgundy bg-brand-cream px-6 py-8 sm:flex-row sm:justify-between xl:min-h-[311px] xl:gap-[25px] xl:px-[14px] xl:py-10"
    >
      <BannerCopy banner={EVENTS_BANNER} titleId="events-banner-title" theme="events" />
      <img
        src={ASSETS.hospitalityTable}
        alt=""
        loading="lazy"
        className="h-auto w-40 shrink-0 object-contain sm:w-[37.4%] sm:max-w-[235.18px]"
      />
    </article>
  )
}

export function PromoBanners() {
    const { hash, key } = useLocation()

    useEffect(() => {
        if (hash === "#shipping-banner-title" || hash === "#events-banner-title") {
            document.getElementById(hash.slice(1))?.scrollIntoView()
        }
    }, [hash, key])

    return (
        <section aria-label="الشحن الخارجي والمناسبات" className="font-sans tracking-normal">
        {/* في RTL: الشحن على اليمين والمناسبات على اليسار */}
        <Container className="grid max-w-[1401px] gap-[17px] lg:grid-cols-2">
            <ShippingBanner />
            <EventsBanner />
        </Container>
        </section>
    )
}
