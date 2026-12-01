import { Link, NavLink } from "react-router-dom"
import { ArrowLeft, ShoppingCart } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Container } from "@/components/shared/Container"
import { ASSETS } from "@/lib/assets"
import { cn } from "@/lib/utils"
import { MobileNav } from "./MobileNav"
import { MENU_LINKS, PROMO_NAV_LINKS } from "./NavLinks"

const navLinkClass = "block whitespace-nowrap border-b-2 p-2 text-2xl leading-none transition-colors"
const inactiveNavLinkClass = "border-transparent font-light text-brand-ink hover:text-brand-burgundy"

export function Navbar() {
    return (
        <header className="sticky top-0 z-40 bg-brand-paper">
        <Container className="flex h-18 max-w-[1394px] items-center justify-between gap-4 xl:h-[107px]">
            <Link to="/" aria-label="مونة — الصفحة الرئيسية" className="shrink-0">
            <img src={ASSETS.logo} alt="مونة" width={166} height={68} className="h-11 w-auto xl:h-[67px]" />
            </Link>

            <nav aria-label="التنقل الرئيسي" className="hidden xl:block">
            <ul className="flex items-center gap-4 min-[1400px]:gap-[30px]">
                {MENU_LINKS.map((link) => (
                <li key={link.to}>
                    <NavLink
                    to={link.to}
                    end={link.end}
                    className={({ isActive }) =>
                        cn(
                        navLinkClass,
                        isActive
                            ? "border-brand-burgundy font-bold text-brand-burgundy"
                            : inactiveNavLinkClass
                        )
                    }
                    >
                    {link.label}
                    </NavLink>
                </li>
                ))}
                {PROMO_NAV_LINKS.map((link) => (
                <li key={link.to}>
                    <Link to={link.to} className={cn(navLinkClass, inactiveNavLinkClass)}>
                        {link.label}
                    </Link>
                </li>
                ))}
            </ul>
            </nav>

            <div className="flex shrink-0 items-center gap-3 xl:gap-5">
            <Button
                asChild
                className="hidden h-[49px] w-[159px] gap-[5px] rounded-[10px] text-xl font-light text-[#fafafa] xl:inline-flex"
            >
                <Link to="/products">
                اطلب طبختك
                <ArrowLeft className="size-6" />
                </Link>
            </Button>

            <Button
                asChild
                variant="secondary"
                size="icon"
                className="size-10 rounded-[5px] bg-brand-sand text-brand-ink hover:bg-brand-sand/70 xl:size-[50px]"
            >
                <Link to="/cart" aria-label="سلة التسوق">
                <ShoppingCart className="size-[22px]" />
                </Link>
            </Button>

            <MobileNav />
            </div>
        </Container>
        </header>
    )
}
