import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Container } from "@/components/shared/Container"
import { SectionTitle } from "@/components/shared/SectionTitle"
import { ASSETS } from "@/lib/assets"
import { GIFT_CTA } from "../data"

export function GiftCtaSection() {
    return (
        <section
        aria-labelledby="gift-cta-title"
        className="overflow-clip bg-brand-olive text-[#ffffff]"
        >
        <Container className="flex max-w-296.5 flex-col items-center gap-8 py-12 md:flex-row md:justify-between md:gap-16 xl:min-h-[315px]">
            <div className="md:max-w-174.5">
            <SectionTitle id="gift-cta-title" className="text-brand-cream">
                {GIFT_CTA.title}
            </SectionTitle>
            <p className="mt-6 text-base leading-7 text-brand-cream xl:mt-[35px] xl:text-xl">{GIFT_CTA.description}</p>
            <Button
                asChild
                className="mt-6 h-12.25 rounded-lg bg-neutral-50 px-6 text-brand-olive hover:bg-[#fafafa]/90"
            >
                <Link className="text-[20px]" to={GIFT_CTA.href}>{GIFT_CTA.buttonLabel}</Link>
            </Button>
            </div>

            <img
            src={ASSETS.grandmaIcon}
            alt=""
            aria-hidden="true"
            loading="lazy"
            className="h-40 w-auto object-contain md:h-52 xl:-translate-x-18 xl:scale-150"
            />
        </Container>
        </section>
    )
}
