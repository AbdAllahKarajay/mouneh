import { Link, NavLink, useLocation } from "react-router-dom"
import { HeaderActions } from "@/features/header-actions/HeaderActions"
import { Container } from "@/components/shared/Container"
import { ASSETS } from "@/lib/assets"
import { cn } from "@/lib/utils"
import { MobileNav } from "./MobileNav"
import { isSearchOnlyNavigation, MENU_LINKS, navLinkTypography } from "./NavLinks"

const navLinkClass = "block whitespace-nowrap border-b-2 px-2 py-3 text-center transition-colors"
const inactiveNavLinkClass = "border-transparent font-light text-brand-ink hover:text-brand-burgundy"

export function Navbar() {
    const location = useLocation()

    return (
        <header className="sticky top-0 z-40 bg-brand-paper">
        <Container className="flex h-18 max-w-[1440px] items-center justify-between gap-2 max-sm:grid max-sm:h-22 max-sm:grid-cols-[44px_1fr_80px] xl:grid xl:h-[107px] xl:grid-cols-[1fr_auto_1fr] min-[1440px]:px-[55px]">
            <Link to="/" aria-label="مونة — الصفحة الرئيسية" className="shrink-0 justify-self-start max-sm:col-start-2 max-sm:row-start-1 max-sm:justify-self-center">
            <img src={ASSETS.logo} alt="مونة" width={166} height={68} className="h-11 w-auto xl:h-[67px]" />
            </Link>

            <nav aria-label="التنقل الرئيسي" className="hidden xl:block">
            <ul className="flex items-center gap-4 min-[1400px]:gap-[30px]">
                {MENU_LINKS.map((link) => (
                <li key={link.to}>
                    <NavLink
                    to={link.to}
                    end={link.end}
                    preventScrollReset={isSearchOnlyNavigation(location, link.to)}
                    className={({ isActive }) =>
                        cn(
                        navLinkClass,
                        navLinkTypography,
                        isActive
                            ? "border-brand-burgundy font-normal text-brand-burgundy"
                            : inactiveNavLinkClass
                        )
                    }
                    >
                    {link.label}
                    </NavLink>
                </li>
                ))}
            </ul>
            </nav>

            <div className="flex shrink-0 items-center gap-2 justify-self-end max-sm:contents">
            <HeaderActions />
            <MobileNav />
            </div>
        </Container>
        </header>
    )
}
