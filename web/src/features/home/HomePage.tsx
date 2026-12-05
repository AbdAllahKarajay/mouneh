import { BestSellersSection } from "./components/BestSellersSection"
import { CategoriesSection } from "./components/CategoriesSection"
import { FeaturesStrip } from "./components/FeaturesStrip"
import { GiftCtaSection } from "./components/GiftCtaSection"
import { GrandmasSection } from "./components/GrandmasSection"
import { HeroSection } from "./components/HeroSection"
import { PromoBanners } from "./components/PromoBanners"
import { SeasonBoxesSection } from "./components/SeasonBoxesSection"

export function HomePage() {
  return (
    <div className="flex flex-col gap-[35px] bg-brand-paper pb-10 max-sm:gap-6 max-sm:pb-6 xl:gap-[75px] xl:pb-[51px]">
      <HeroSection />
      <FeaturesStrip />
      <CategoriesSection />
      <BestSellersSection />
      <GiftCtaSection />
      <GrandmasSection />
      <PromoBanners />
      <SeasonBoxesSection />
    </div>
  )
}
