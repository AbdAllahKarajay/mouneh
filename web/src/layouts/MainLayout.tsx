import { useRef } from "react"
import { Link, Outlet, useLocation } from "react-router-dom"
import { Footer } from "./Footer"
import { Navbar } from "./Navbar"

export function MainLayout() {
    const { search } = useLocation()
    const main = useRef<HTMLElement>(null)

    return (
        <div className="flex min-h-svh flex-col">
        <Link
            to={{ search, hash: "#main" }}
            onClick={() => main.current?.focus({ preventScroll: true })}
            className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:right-2 focus:z-50 focus:rounded-lg focus:bg-brand-burgundy focus:px-4 focus:py-2 focus:text-white"
        >
            تخطّي إلى المحتوى
        </Link>
        <Navbar />
        <main
            ref={main}
            id="main"
            tabIndex={-1}
            data-motion-page=""
            onAnimationEnd={(event) => {
                if (event.target === event.currentTarget) event.currentTarget.removeAttribute("data-motion-enter")
            }}
            className="flex-1 scroll-mt-18 bg-brand-paper max-sm:scroll-mt-22 xl:scroll-mt-[107px]"
        >
            <Outlet />
        </main>
        <Footer />
        </div>
    )
}
