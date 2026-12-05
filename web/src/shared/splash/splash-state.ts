/**
 * @module shared/splash/splash-state
 * @purpose Whether the opening splash still covers the page, so things that greet the visitor (the chat pill) wait for it.
 * @rules - Decided once per page load, when this module loads; moving between pages inside the site never shows it.
 *          As in similar apps (the logo plays on a cold start, a quick mark on a warm one), Farah 2026-12-06:
 *          "full" (the video) when the site opens in a new tab, or the tab comes back after 30 minutes or more;
 *          "short" (the still logo) on a refresh or another load in the same tab within 30 minutes.
 *          sessionStorage `mouneh.splash.seen` keeps the time of the last load.
 *        - `finishSplash()` is called by Splash when it is gone; `useSplashDone()` re-renders its callers then. It also
 *          removes the brand-sand background index.html paints before the JS arrives (E8).
 * @used-by shared/splash/Splash, shared/chatbot/ChatWidget (teaser)
 */
import { useSyncExternalStore } from "react"

const SEEN_KEY = "mouneh.splash.seen"

const COLD_AFTER_MS = 30 * 60_000

/** A cold start: no load in this tab yet, or the last one was 30 minutes ago or more. */
function coldStart(): boolean {
  try {
    const last = Number(sessionStorage.getItem(SEEN_KEY))
    sessionStorage.setItem(SEEN_KEY, String(Date.now()))
    return !last || Date.now() - last >= COLD_AFTER_MS
  } catch {
    return false
  }
}

const mode: "full" | "short" = coldStart() ? "full" : "short"
let done = false
const listeners = new Set<() => void>()

export function splashMode(): "full" | "short" {
  return mode
}

export function splashPending(): boolean {
  return !done
}

export function finishSplash() {
  if (done) return
  done = true
  document.documentElement.style.removeProperty("background-color")
  listeners.forEach((listener) => listener())
}

export function useSplashDone(): boolean {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    () => done,
  )
}
