import { useLayoutEffect, useRef } from "react"
import { useLocation } from "react-router-dom"

// These routes already use m-enter on their own content. Auth uses its own shell.
const existingEntrance = /^\/(?:cart\/?$|checkout\/?$|notifications\/?$|account(?:\/|$))/i

export function RouteMotion() {
  const { pathname } = useLocation()
  const previous = useRef(pathname)

  useLayoutEffect(() => {
    if (previous.current === pathname) return
    previous.current = pathname

    const page = document.querySelector<HTMLElement>("[data-motion-page]")
    if (!page) return

    // Reset the CSS animation if the next navigation lands before it finishes.
    if (page.hasAttribute("data-motion-enter")) {
      page.removeAttribute("data-motion-enter")
      void getComputedStyle(page).animationName
    }

    if (!existingEntrance.test(pathname) || !page.querySelector(".m-enter")) {
      page.setAttribute("data-motion-enter", page.querySelector(".catalog-image-capture") ? "shared" : "")
    }
  }, [pathname])

  return null
}
