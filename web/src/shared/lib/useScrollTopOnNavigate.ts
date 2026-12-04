/**
 * @hook useScrollTopOnNavigate
 * @module shared/lib
 * @purpose Opens a Part B page at the top: the site scrolls on the window, and a client-side route change keeps the
 *          previous page's scroll (e.g. the cart opened half-way down after adding a product from a long page).
 * @rules - Runs on every new pathname reached by a link or navigate() (PUSH / REPLACE).
 *        - Back / forward (POP) is left to the browser, so returning to a list keeps its place.
 *        - Query-only changes (filters, pages, ?redirect) keep the scroll.
 * @used-by CartPage, RequireAuth (checkout, account, notifications), AuthShell
 */
import { useLayoutEffect } from "react"
import { useLocation, useNavigationType } from "react-router-dom"

export function useScrollTopOnNavigate() {
  const { pathname } = useLocation()
  const type = useNavigationType()

  useLayoutEffect(() => {
    if (type !== "POP") window.scrollTo({ top: 0, left: 0, behavior: "instant" })
  }, [pathname, type])
}
