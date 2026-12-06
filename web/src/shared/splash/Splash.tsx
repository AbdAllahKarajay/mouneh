/**
 * @component Splash
 * @feature shared/splash
 * @purpose Opening splash: the moving «مونة» logo (the designer's motion video) over the whole screen, then the page.
 * @rules - When (splash-state): "full" (the video, ~3.3s) when the site opens (new tab, or back after 30 min); "short"
 *          (the still logo, ~1s) on a refresh or another load. Never between pages inside the site: those keep their skeletons.
 *        - Look: full screen brand-sand, the same color as the video background, so the video has no visible box;
 *          its edges also fade out (radial mask) to hide the tiny color shift of the encoding. Logo square up to 460px.
 *        - Files in public/splash: splash.webm (VP9, 720px, ~80KB) first, splash.mp4 (H.264) for Safari, and
 *          splash-poster.webp (the last frame). Converted from the designer's 1080px MP4 (813KB), no sound.
 *        - Timing (a little longer than the video so the logo is seen, not too long, Farah 2026-12-06): the 2s video plays
 *          once, the finished logo holds 800ms, then the screen fades out (500ms) while the logo grows a little. A click, «تخطّي» or Escape ends it at
 *          once. Safety: 7s at most; if the video cannot play (error, autoplay refused) the still logo shows for 1.8s.
 *        - Short: the still logo for 500ms, then the same fade; no «تخطّي» (a click or Escape still ends it).
 *        - prefers-reduced-motion: the still logo for 1.5s, then a plain fade.
 *        - The page under it is already rendering; page scroll is locked while it shows. finishSplash() lets the
 *          chat pill and others start after it.
 * @used-by features/header-actions/HeaderActions (mounted on every page through the Navbar)
 * @spec designer motion video «مونة.mp4» (2026-12-05)
 */
import "./splash.css"
import { useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { cn } from "@/lib/utils"
import { SPLASH_LABELS as L } from "./labels"
import { finishSplash, splashMode, splashPending } from "./splash-state"

const HOLD_MS = 800
const LEAVE_MS = 500
const MAX_MS = 7000
const STILL_MS = 1800
const REDUCED_MS = 1500
const SHORT_MS = 500

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches

export function Splash() {
  const [visible, setVisible] = useState(splashPending)
  const short = splashMode() === "short"
  const [still, setStill] = useState(() => short || reducedMotion())
  const [leaving, setLeaving] = useState(false)
  const video = useRef<HTMLVideoElement>(null)
  const holdTimer = useRef<number | undefined>(undefined)

  function holdLogo() {
    if (leaving || holdTimer.current !== undefined) return
    holdTimer.current = window.setTimeout(() => {
      holdTimer.current = undefined
      setLeaving(true)
    }, HOLD_MS)
  }

  useEffect(() => {
    if (!visible) return
    const root = document.documentElement
    const overflow = root.style.overflow
    root.style.overflow = "hidden"
    const safety = window.setTimeout(() => setLeaving(true), MAX_MS)
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setLeaving(true)
    window.addEventListener("keydown", onKey)
    if (!still) video.current?.play().catch(() => setStill(true))
    return () => {
      root.style.overflow = overflow
      window.clearTimeout(safety)
      window.clearTimeout(holdTimer.current)
      holdTimer.current = undefined
      window.removeEventListener("keydown", onKey)
    }
  }, [visible, still])

  useEffect(() => {
    if (still && visible && !leaving) {
      const timer = window.setTimeout(() => setLeaving(true), reducedMotion() ? REDUCED_MS : short ? SHORT_MS : STILL_MS)
      return () => window.clearTimeout(timer)
    }
  }, [still, visible, leaving, short])

  useEffect(() => {
    if (!leaving) return
    window.clearTimeout(holdTimer.current)
    holdTimer.current = undefined
    const timer = window.setTimeout(() => {
      setVisible(false)
      finishSplash()
    }, LEAVE_MS)
    return () => window.clearTimeout(timer)
  }, [leaving])

  if (!visible) return null

  return createPortal(
    <div
      dir="rtl"
      role="status"
      aria-label={L.loading}
      onClick={() => setLeaving(true)}
      className={cn("splash fixed inset-0 z-[100] grid cursor-pointer place-items-center bg-brand-sand", leaving && "splash-leave")}
    >
      <div className="splash-logo aspect-square w-[min(78vmin,460px)]">
        {still ? (
          <img src="/splash/splash-poster.webp" alt="" className="size-full" />
        ) : (
          <video
            ref={video}
            muted
            playsInline
            autoPlay
            preload="auto"
            aria-hidden="true"
            disablePictureInPicture
            onEnded={holdLogo}
            onError={() => setStill(true)}
            className="size-full object-contain"
          >
            <source src="/splash/splash.webm" type="video/webm" />
            <source src="/splash/splash.mp4" type="video/mp4" onError={() => setStill(true)} />
          </video>
        )}
      </div>
      {!short && (
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation()
            setLeaving(true)
          }}
          className="absolute bottom-[max(2rem,env(safe-area-inset-bottom))] rounded-full px-4 py-2 text-sm font-light text-brand-burgundy/70 outline-none transition-colors hover:bg-brand-cream/60 hover:text-brand-burgundy focus-visible:ring-2 focus-visible:ring-brand-orange"
        >
          {L.skip}
        </button>
      )}
    </div>,
    document.body,
  )
}
