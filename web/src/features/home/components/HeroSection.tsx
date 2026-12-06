/**
 * @file HeroSection — هيرو الرئيسية «من إيد التيتة غير»
 * @purpose خلفية خمرية بنقش الهوية، نص الهيرو، وقوس كريمي فيه إيد التيتة عم تسلّم مرطبان مونة لإيد من جيل تاني.
 * @motion دخول: إيد التيتة من اليسار، الإيد التانية من اليمين، توهج وبريق خفيف، والنص يطلع بالتتابع.
 *         مع السكرول (ديسكتوب): الهيرو بيثبت شوي تحت الهيدر لحد ما تخلص الحركة العكسية (الإيدين بينسحبوا، النص
 *         والقوس بيختفوا)، وباقي الصفحة بتطلع فوقه (HomePage)؛ الرجوع لفوق بيرجّعها. موبايل: بلا تثبيت.
 *         prefers-reduced-motion: بلا حركة، اختفاء بالشفافية فقط.
 * @assets /images/hero/teta.webp، /images/hero/recv.webp (طبقتين بنفس الأبعاد 1200×683)، /images/hero/grain.png، /images/hero/pattern-cream.png (النقش، مشترك مع هيدر الرئيسية).
 */
import { useEffect, useRef } from "react"
import { Link } from "react-router-dom"
import { ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Container } from "@/components/shared/Container"
import { useReducedMotion } from "@/shared/motion/useReducedMotion"
import "./hero-motion.css"

const actionClass = "h-12 rounded-[14px] px-6 text-lg/none font-semibold max-sm:h-11 max-sm:px-4 max-sm:text-base/none"

const clamp = (v: number) => Math.max(0, Math.min(1, v))
const range = (p: number, a: number, b: number) => clamp((p - a) / (b - a))
const smooth = (t: number) => t * t * (3 - 2 * t)

/** يربط تقدّم خروج الهيرو من الشاشة بمتغيرات CSS تحرّك الطبقات بالعكس. */
function useHeroScroll(trackRef: React.RefObject<HTMLDivElement | null>, ref: React.RefObject<HTMLElement | null>, reduced: boolean) {
    useEffect(() => {
        const el = ref.current
        const track = trackRef.current
        if (!el || !track) return
        let frame = 0
        const update = () => {
            frame = 0
            // ديسكتوب: الهيرو مثبّت (sticky) جوّا track أطول منه، فالتقدّم = السكرول ضمن مسافة التثبيت.
            // موبايل (بلا تثبيت): التقدّم = خروج الهيرو من الشاشة.
            const pinned = getComputedStyle(el).position === "sticky"
            const p = pinned
                ? clamp((parseFloat(getComputedStyle(el).top) - track.getBoundingClientRect().top) / Math.max(1, track.offsetHeight - el.offsetHeight))
                : clamp(-el.getBoundingClientRect().top / Math.max(1, el.offsetHeight * 0.75))
            const hands = smooth(range(p, 0, 0.55))
            const text = smooth(range(p, 0.12, 0.7))
            const arch = smooth(range(p, 0.4, 1))
            const s = el.style
            if (!reduced) {
                s.setProperty("--p-hands", String(hands))
                s.setProperty("--p-text", String(text))
                s.setProperty("--p-arch", String(arch))
            }
            s.setProperty("--o-recv", String(1 - smooth(range(p, 0.05, 0.5))))
            s.setProperty("--o-teta", String(1 - smooth(range(p, 0.2, 0.65))))
            s.setProperty("--o-glow", String(1 - smooth(range(p, 0, 0.3))))
            s.setProperty("--o-text", String(1 - text))
            s.setProperty("--o-arch", String(1 - arch))
        }
        const onScroll = () => { if (!frame) frame = requestAnimationFrame(update) }
        update()
        window.addEventListener("scroll", onScroll, { passive: true })
        window.addEventListener("resize", onScroll)
        return () => {
            window.removeEventListener("scroll", onScroll)
            window.removeEventListener("resize", onScroll)
            if (frame) cancelAnimationFrame(frame)
        }
    }, [trackRef, ref, reduced])
}

const Spark = () => (
    <svg viewBox="0 0 24 24" aria-hidden="true">
        <path fill="currentColor" d="M12 0c.9 6.4 2.6 8.6 12 12-9.4 3.4-11.1 5.6-12 12-.9-6.4-2.6-8.6-12-12C9.4 8.6 11.1 6.4 12 0z" />
    </svg>
)

export function HeroSection() {
    const trackRef = useRef<HTMLDivElement>(null)
    const sectionRef = useRef<HTMLElement>(null)
    const heroRef = useRef<HTMLDivElement>(null)
    const reducedMotion = useReducedMotion()
    useHeroScroll(trackRef, sectionRef, reducedMotion)

    const replay = () => {
        const el = heroRef.current
        if (!el || reducedMotion) return
        el.classList.remove("hero-play")
        void el.offsetWidth
        el.classList.add("hero-play")
    }

    return (
        <div ref={trackRef} className="hero-track">
        <section
            ref={sectionRef}
            aria-labelledby="hero-title"
            className="hero-pin wine-pattern overflow-hidden bg-brand-burgundy text-brand-cream"
        >
            <div ref={heroRef} className="hero-play h-full">
                <Container className="grid h-full max-w-329.75 items-center gap-12 py-14 max-md:gap-10 max-md:py-10 max-sm:text-center md:grid-cols-[1fr_auto] lg:gap-[7vw]">
                    <div className="hero-copy max-w-[540px] max-sm:mx-auto">
                        <h1 id="hero-title" className="text-[clamp(2.25rem,4.7vw,4.4rem)] leading-[1.12] font-extrabold text-brand-cream">
                            من إيد التيتة <span className="text-brand-orange">غير</span>
                            <span className="mt-3 block text-[clamp(1.6rem,3vw,2.9rem)] leading-[1.25] font-semibold text-brand-sand">
                                لسفرتك، وين ما كنت
                            </span>
                        </h1>

                        <p className="mt-7 max-w-[470px] text-base leading-[1.9] font-light text-brand-cream/85 max-sm:mx-auto lg:text-xl">
                            جدّاتنا فتحولك مطابخهن: مونة موسمية وأكلات بيتية معمولة بإيدين بتعرف معنى البركة.
                        </p>

                        <div className="mt-10 flex flex-wrap items-center gap-4 max-sm:mt-8 max-sm:justify-center max-sm:gap-3">
                            <Button asChild className={actionClass + " bg-brand-orange text-brand-ink hover:bg-brand-orange/90"}>
                                <Link to="/products">
                                    اطلب طبختك
                                    <ArrowLeft className="size-5" />
                                </Link>
                            </Button>
                            <Button
                                asChild
                                variant="outline"
                                className={actionClass + " border-brand-cream/75 bg-transparent text-brand-cream hover:bg-brand-cream/10 hover:text-brand-cream"}
                            >
                                <Link to="/grandmas">تعرّف على جدّاتنا</Link>
                            </Button>
                        </div>
                    </div>

                    <div
                        className="hero-arch max-sm:mx-auto"
                        onClick={replay}
                        role="img"
                        aria-label="إيد التيتة عم تسلّم مرطبان مونة لإيد حدا من جيل تاني"
                    >
                        <div className="hero-visual">
                            <div className="hero-wrap hero-glow-scroll"><div className="hero-glow" /></div>
                            <div className="hero-wrap hero-recv-scroll">
                                <div className="hero-wrap hero-recv-in">
                                    <img className="hero-layer" src="/images/hero/recv.webp" alt="" width={1200} height={683} decoding="async" />
                                </div>
                            </div>
                            <div className="hero-wrap hero-teta-scroll">
                                <div className="hero-wrap hero-teta-in">
                                    <img className="hero-layer" src="/images/hero/teta.webp" alt="" width={1200} height={683} fetchPriority="high" />
                                </div>
                            </div>
                            <div className="hero-wrap hero-glow-scroll">
                                <span className="hero-spark hero-s1"><Spark /></span>
                                <span className="hero-spark hero-s2"><Spark /></span>
                                <span className="hero-spark hero-s3"><Spark /></span>
                            </div>
                        </div>
                    </div>
                </Container>
            </div>
        </section>
        </div>
    )
}
