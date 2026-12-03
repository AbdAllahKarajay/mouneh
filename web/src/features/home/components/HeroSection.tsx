import { Link } from "react-router-dom"
import { ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Container } from "@/components/shared/Container"
import { ASSETS } from "@/lib/assets"

const actionClass = "h-10 w-[159px] rounded-[12px] px-3 text-xl/none font-light"

export function HeroSection() {
    return (
        <section aria-labelledby="hero-title" className="flex min-h-[calc(100svh-4.5rem)] items-center py-10 xl:mb-[13px] xl:min-h-[calc(100svh-107px)]">
        <Container className=" grid max-w-[1319px] items-center gap-10 md:grid-cols-[664fr_546fr] md:gap-8 lg:gap-[45px]">
            <div className="xl:ps-4">
            <h1
                id="hero-title"
                className="text-[clamp(1.75rem,4.45vw,4rem)] leading-[1.24] font-bold text-brand-ink"
            >
                من إيد التيتة غير....
                <span className="block text-brand-olive">لسفرتك، وين ماكنت</span>
            </h1>

            <p className="mt-[15px] text-base leading-snug font-light text-[#5c473e] lg:text-xl xl:flex xl:min-h-[86px] xl:items-center xl:text-2xl">
                لكل حدا اشتياق لريحة البيت، أو ما عاد عنده وقت يطبخ؛ جدّاتنا
                فتحولك مطابخهن. مونة موسمية وأكلات بيتية معمولة بإيدين بتعرف معنى
                البركة.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-[15px] lg:mt-[35px]">
                <Button asChild className={actionClass + " bg-brand-burgundy text-[#FAFAFA] hover:bg-brand-burgundy/90"}>
                <Link to="/products">
                    اطلب طبختك
                    <ArrowLeft className="size-6" />
                </Link>
                </Button>
                <Button
                asChild
                variant="outline"
                className={actionClass + " border-brand-burgundy bg-[#FAFAFA] text-brand-burgundy hover:bg-brand-cream hover:text-brand-burgundy"}
                >
                <Link to="/grandmas">تعرف على جداتنا</Link>
                </Button>
            </div>
            </div>

            <div className="mx-auto aspect-[546/455] w-full max-w-md overflow-hidden rounded-2xl [clip-path:inset(0_round_var(--radius))] md:max-w-none">
                <video
                    src="/video/hero-video.mp4"
                    poster={ASSETS.heroPantry}
                    autoPlay
                    muted
                    playsInline
                    preload="metadata"
                    aria-label="خزانة مونة فيها برطمانات دبس ومكدوس ومخلل وزيت وزعتر ولبنة"
                    width={546}
                    height={455}
                    className="block size-full object-contain"
                />
            </div>
        </Container>
        </section>
    )
}
