import { Link } from "react-router-dom"
import { Rating } from "@/components/shared/Rating"
import { Button } from "@/components/ui/button"
import { PRIMARY_BUTTON_HOVER } from "@/lib/button-styles"
import { ROUTES } from "@/lib/routes"
import { cn } from "@/lib/utils"

export type ProductAvailability = "available" | "preorder" | "unavailable"

export type ProductCardData = {
    id: string
    name: string
    grandmaName: string
    rating: number
    price: string
    unit: string
    availability: ProductAvailability
    image: string
}

const AVAILABILITY: Record<
    ProductAvailability,
    { label: string; className: string }
    > = {
    available: { label: "متوفر", className: "bg-brand-olive" },
    preorder: { label: "طلب مسبق", className: "bg-brand-orange" },
    unavailable: { label: "غير متوفر", className: "bg-[#767676]" },
}

type ProductCardProps = {
    product: ProductCardData
}

export function ProductCard({ product }: ProductCardProps) {
    const badge = AVAILABILITY[product.availability]

    return (
        <article className="relative flex h-full flex-col overflow-hidden rounded-2xl border border-brand-sand bg-white/60 transition-all duration-200 hover:-translate-y-1 hover:border-brand-burgundy/30 hover:shadow-lg hover:shadow-brand-ink/10 motion-reduce:transition-none motion-reduce:hover:translate-y-0">
        <div className="relative">
            <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            className="aspect-16/10 w-full object-cover"
            />
            {/* 16px / 400 / أبيض #FFFFFF — حشو 5×16 — نصف قطر 16px */}
            <span
            className={cn(
                "absolute top-3 right-3 rounded-[16px] px-4 py-1.25 text-base leading-none font-normal text-white",
                badge.className
            )}
            >
            {badge.label}
            </span>
        </div>

        <div className="flex flex-1 flex-col gap-3 p-4">
            <div className="flex items-center justify-between gap-2">
            <h3 className="text-2xl leading-none font-bold text-[#39251E]">
                <Link
                to={ROUTES.product(product.id)}
                className="outline-none after:absolute after:inset-0 after:rounded-2xl focus-visible:after:ring-2 focus-visible:after:ring-brand-burgundy focus-visible:after:ring-inset"
                >
                {product.name}
                </Link>
            </h3>
            <Rating
                value={product.rating}
                starPosition="right"
                className="text-sm text-brand-ink"
            />
            </div>

            <p className="text-sm text-brand-ink/70">
            من إيدين {product.grandmaName}
            </p>

            <div className="flex items-baseline justify-between border-t border-brand-sand pt-3">
            <span className="text-base font-bold text-brand-burgundy">
                {product.price}
            </span>
            <span className="text-xs text-brand-ink/60">{product.unit}</span>
            </div>

            <Button
            type="button"
            className={cn(
                "relative z-10 mt-auto h-10 w-full cursor-pointer rounded-lg text-xl leading-none font-bold",
                PRIMARY_BUTTON_HOVER
            )}
            >
            أضف إلى السلة
            </Button>
        </div>
        </article>
    )
}