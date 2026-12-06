import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { preload } from "react-dom"
import { Link } from "react-router-dom"
import { ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Container } from "@/components/shared/Container"
import { ASSETS } from "@/lib/assets"
import { useReducedMotion } from "@/shared/motion/useReducedMotion"
import "./hero-motion.css"

const actionClass = "h-10 w-[159px] rounded-[12px] px-3 text-xl/none font-light max-sm:w-28 max-sm:px-2 max-sm:text-sm/none max-sm:font-normal"
const introKey = "moneh.hero-intro-seen"
let seenInDocument = false

function isFirstHeroVisit() {
    try {
        return !seenInDocument && sessionStorage.getItem(introKey) !== "1"
    } catch {
        return !seenInDocument
    }
}

function prefersDataSaver() {
    const connection = "connection" in navigator ? navigator.connection : undefined
    return typeof connection === "object" && connection !== null && "saveData" in connection && connection.saveData === true
}

export function HeroSection() {
    const [firstVisit] = useState(isFirstHeroVisit)
    const [saveData] = useState(prefersDataSaver)
    const [videoFailed, setVideoFailed] = useState(false)
    const videoRef = useRef<HTMLVideoElement>(null)
    const reducedMotion = useReducedMotion()
    const showIntro = firstVisit && !reducedMotion && !saveData
    const playVideo = !reducedMotion && !saveData && !videoFailed
    preload(ASSETS.heroPantry, { as: "image", fetchPriority: "high" })

    useLayoutEffect(() => {
        if (!firstVisit) return
        seenInDocument = true
        try {
            sessionStorage.setItem(introKey, "1")
        } catch {
            // The document-level flag also covers storage-disabled sessions.
        }
    }, [firstVisit])

    useEffect(() => {
        const video = videoRef.current
        if (!playVideo || !video) return

        const pause = () => {
            if (!video.paused) video.pause()
        }

        const replayAfterRestore = (event: PageTransitionEvent) => {
            if (!event.persisted) return
            video.currentTime = 0
            void video.play().catch(() => undefined)
        }

        window.addEventListener("pagehide", pause)
        window.addEventListener("pageshow", replayAfterRestore)
        return () => {
            window.removeEventListener("pagehide", pause)
            window.removeEventListener("pageshow", replayAfterRestore)
            pause()
        }
    }, [playVideo])

    return (
        <section aria-labelledby="hero-title" className="flex min-h-[calc(100svh-4.5rem)] items-center py-10 max-sm:min-h-0 max-sm:pt-4 max-sm:pb-6 xl:min-h-[calc(100svh-107px)]">
        <Container className="grid max-w-329.75 items-center gap-10 max-sm:gap-6 max-sm:text-center md:grid-cols-[664fr_546fr] md:gap-8 lg:gap-[45px]">
            <div className={showIntro ? "hero-intro xl:ps-4" : "xl:ps-4"}>
            <h1
                id="hero-title"
                className="text-[clamp(1.75rem,4.45vw,4rem)] leading-[1.24] font-bold text-brand-ink max-sm:text-[28px]/[34px]"
            >
                من إيد التيتة غير....
                <span className="block text-brand-olive">لسفرتك، وين ماكنت</span>
            </h1>

            <p className="mt-[15px] text-base leading-snug font-light text-[#5c473e] max-sm:mt-4 max-sm:text-center max-sm:font-sans max-sm:text-sm/[17px] max-sm:font-normal max-sm:tracking-normal lg:text-xl xl:flex xl:min-h-[86px] xl:items-center xl:text-2xl">
                لكل حدا اشتياق لريحة البيت، أو ما عاد عنده وقت يطبخ؛ جدّاتنا
                فتحولك مطابخهن. مونة موسمية وأكلات بيتية معمولة بإيدين بتعرف معنى
                البركة.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3.75 max-sm:mt-4 max-sm:justify-center max-sm:gap-2 lg:mt-[35px]">
                <Button asChild className={actionClass + " bg-brand-burgundy text-[#FAFAFA] hover:bg-brand-burgundy/90"}>
                <Link to="/products">
                    اطلب طبختك
                    <ArrowLeft className="size-6 max-sm:size-3.5" />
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

            <div className="mx-auto aspect-546/455 w-full max-w-md overflow-hidden rounded-2xl [clip-path:inset(0_round_var(--radius))] max-sm:max-w-[304px] md:max-w-none">
                <video
                    ref={videoRef}
                    key={playVideo ? "intro" : "poster"}
                    src={playVideo ? "/video/hero-video-optimized.mp4" : undefined}
                    poster={ASSETS.heroPantry}
                    autoPlay={playVideo}
                    muted
                    playsInline
                    preload={playVideo ? "metadata" : "none"}
                    onError={playVideo ? () => setVideoFailed(true) : undefined}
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
