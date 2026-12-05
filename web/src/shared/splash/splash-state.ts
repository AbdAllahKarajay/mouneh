/**
 * @module shared/splash/splash-state
 * @purpose Whether the opening splash still covers the page, so things that greet the visitor (the chat pill) wait for it.
 * @rules - Decided once, when this module loads: the splash plays on the first open of the site in a tab (sessionStorage
 *          `mouneh.splash.seen`); a refresh or a link opened in the same tab later skips it.
 *        - `finishSplash()` is called by Splash when it is gone; `useSplashDone()` re-renders its callers then. It also
 *          removes the brand-sand background index.html paints before the JS arrives (E8).
 * @used-by shared/splash/Splash, shared/chatbot/ChatWidget (teaser)
 */
import { useSyncExternalStore } from "react"

const SEEN_KEY = "mouneh.splash.seen"

function firstOpen(): boolean {
  try {
    if (sessionStorage.getItem(SEEN_KEY)) return false
    sessionStorage.setItem(SEEN_KEY, "1")
    return true
  } catch {
    return false
  }
}

let done = !firstOpen()
if (done) document.documentElement.style.removeProperty("background-color")
const listeners = new Set<() => void>()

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
