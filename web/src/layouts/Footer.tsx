import { Link } from "react-router-dom"
import { BsInstagram } from "react-icons/bs"
import { CiFacebook } from "react-icons/ci"
import { Container } from "@/components/shared/Container"
import { ASSETS } from "@/lib/assets"
import { BOXES_LINK, NAV_LINKS } from "./NavLinks"

const CONTACT_LINKS = [
    { to: "/contact", label: "اتصل بنا" },
    { to: "/contact", label: "البريد الالكتروني" },
    { to: "/faq", label: "الأسئلة الشائعة" },
] as const

const linkClass =
    "text-lg leading-tight font-light hover:underline hover:underline-offset-4 xl:text-2xl"

const headingClass = "text-2xl leading-tight font-bold xl:text-4xl"

    export function Footer() {
    return (
        <footer className="border-t border-[#422819] bg-brand-olive text-[#f8f3eb]">
        <Container className="grid max-w-[1264px] gap-8 py-10 sm:grid-cols-2 lg:flex lg:items-start lg:gap-12 xl:min-h-[380px] xl:gap-[90px] xl:py-16">
            <div className="w-[170px] shrink-0 xl:w-[221px]">
                <Link
                to="/"
                aria-label="مونة — الصفحة الرئيسية"
                className="block"
                >
                <img src={ASSETS.logoLight} alt="مونة" width={285} height={132} className="h-auto w-full" />
                </Link>
                <p className="ms-auto w-[53%] text-center text-sm font-bold text-brand-sand">
                من إيد التيتة <span className="text-brand-orange">غير...</span>
                </p>
            </div>

            <nav aria-labelledby="footer-links-title">
            <h2 id="footer-links-title" className={headingClass}>
                روابط سريعة
            </h2>
            <ul className="mt-4 flex flex-col gap-4">
                {[...NAV_LINKS, BOXES_LINK].map((link) => (
                <li key={link.to}>
                    <Link to={link.to} reloadDocument={link.to === BOXES_LINK.to} className={linkClass}>
                    {link.label}
                    </Link>
                </li>
                ))}
            </ul>
            </nav>

            <nav aria-labelledby="footer-contact-title">
            <h2 id="footer-contact-title" className={headingClass}>
                تواصل معنا
            </h2>
            <ul className="mt-4 flex flex-col gap-4">
                {CONTACT_LINKS.map((link) => (
                <li key={link.label}>
                    <Link to={link.to} className={linkClass}>
                    {link.label}
                    </Link>
                </li>
                ))}
            </ul>
            </nav>

            <div className="max-w-[216px]">
            <h2 className={headingClass}>خليك قريب منا</h2>
            <p className="mt-4 text-lg leading-tight font-light xl:text-2xl">
                تابع حكايات جداتنا وأطيب الوصفات الشامية
            </p>
            <ul className="mt-4 flex items-center gap-[22px]">
                <li>
                <a
                    href="https://www.instagram.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="انستغرام"
                    className="inline-flex transition-opacity hover:opacity-80"
                >
                    <BsInstagram aria-hidden="true" className="size-6" />
                </a>
                </li>
                <li>
                <a
                    href="https://www.facebook.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="فيسبوك"
                    className="inline-flex transition-opacity hover:opacity-80"
                >
                    <CiFacebook aria-hidden="true" className="size-6" />
                </a>
                </li>
            </ul>
            </div>
        </Container>
        </footer>
    )
}
