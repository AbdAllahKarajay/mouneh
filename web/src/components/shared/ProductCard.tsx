import { Link } from "react-router-dom"
import { Rating } from "@/components/shared/Rating"
import { Button } from "@/components/ui/button"
import { ASSETS } from "@/lib/assets"
import { PRIMARY_BUTTON_HOVER } from "@/lib/button-styles"
import { ROUTES } from "@/lib/routes"
import { cn } from "@/lib/utils"
import type { Schemas } from "@/api/contract"
import { useAddToCart } from "@/shared/cart"
import { useFormatPrice } from "@/features/checkout/useFormatPrice"
import { useProductPrefetch } from "@/features/products/useProductPrefetch"
import { CatalogImageTransition } from "@/shared/motion/CatalogImageTransition"
import { useCatalogCardMotion } from "@/shared/motion/catalog-image"

export type ProductAvailability = "available" | "preorder" | "unavailable"

export type ProductCardData = {
    id: string
    name: string
    grandmaName: string
    rating?: number
    price: number | string
    unit: string
    availability: ProductAvailability
    image: string
    grandma?: Schemas["GrandmaRef"]
    channels?: Schemas["ProductChannels"]
    isBox?: boolean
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
    variant?: "default" | "home" | "catalog"
    channel?: Schemas["OrderType"]
    motionSlot: string
}

export function ProductCard({ product, variant = "default", channel = "regular", motionSlot }: ProductCardProps) {
    const formatPrice = useFormatPrice()
    const badge = AVAILABILITY[product.availability]
    const isHome = variant === "home"
    const isCatalog = variant === "catalog"
    const hasDesignLayout = isHome || isCatalog
    const isUnavailable = product.availability === "unavailable"
    const canAdd = Boolean(product.grandma && product.channels?.[channel])
    const { add, busy } = useAddToCart()
    const prefetch = useProductPrefetch(product.id, product.isBox)
    const href = product.isBox ? ROUTES.box(product.id) : ROUTES.product(product.id)
    const motion = useCatalogCardMotion(product.isBox ? "box" : "product", product.id, motionSlot, product.image)

    return (
        <article className={cn(
            "relative flex h-full flex-col overflow-hidden rounded-2xl border transition-all duration-200 hover:-translate-y-1 hover:border-brand-burgundy/30 hover:shadow-lg hover:shadow-brand-ink/10 motion-reduce:transition-none motion-reduce:hover:translate-y-0",
            hasDesignLayout ? "border-[#d9c9b5] bg-brand-cream" : "border-brand-sand bg-white/60",
            isCatalog && "font-sans tracking-normal xl:min-h-[418px]",
            isHome && "max-sm:font-sans max-sm:tracking-normal",
        )}>
        <div className="relative">
            <div className="overflow-hidden rounded-b-none">
                <CatalogImageTransition name={motion.name}>
                    <img
                        src={product.image || undefined}
                        {...motion.imageEvents}
                        alt={product.name}
                        loading="lazy"
                        decoding="async"
                        className={cn(
                            "block w-full rounded-b-none object-cover",
                            hasDesignLayout ? "aspect-[323/190]" : "aspect-16/10",
                            isHome && "max-sm:aspect-video",
                            isCatalog && product.image === ASSETS.dishWarakEnab && "origin-top scale-110"
                        )}
                    />
                </CatalogImageTransition>
            </div>
            {/* 16px / 400 / أبيض #FFFFFF — حشو 5×16 — نصف قطر 16px */}
            <span
            className={cn(
                "absolute top-3 right-3 rounded-lg px-4 py-1.25 text-base leading-none font-normal text-white",
                badge.className,
                isHome && "max-sm:top-1.5 max-sm:end-1.5 max-sm:right-auto max-sm:px-1.5 max-sm:py-0.5 max-sm:text-[10px]",
                isHome && product.availability === "available" && "max-sm:hidden",
            )}
            >
            {badge.label}
            </span>
        </div>

        <div className={cn("flex flex-1 flex-col gap-3 p-4", hasDesignLayout && "pt-5", isHome && "max-sm:gap-1 max-sm:px-2 max-sm:pt-2.5 max-sm:pb-2")}>
            <div className={cn("flex items-center justify-between gap-2", isHome && "max-sm:gap-1")}>
            <h3 className={cn("text-2xl font-bold text-[#39251E]", isHome ? "leading-[29px] max-sm:text-right max-sm:text-sm/none max-sm:wrap-break-word max-sm:text-brand-ink" : "leading-none")}>
                <Link
                to={href}
                {...motion.linkProps}
                {...prefetch}
                className="outline-none after:absolute after:inset-0 after:rounded-2xl focus-visible:after:ring-2 focus-visible:after:ring-brand-burgundy focus-visible:after:ring-inset"
                >
                {product.name}
                </Link>
            </h3>
            {product.rating != null && <Rating
                value={product.rating}
                starPosition="right"
                className={cn(
                    hasDesignLayout
                        ? "shrink-0 gap-2 leading-none font-normal text-[#39251e] [&_svg]:size-4 [&_svg]:fill-[#c48128] [&_svg]:text-[#c48128]"
                        : "text-sm text-brand-ink",
                    isHome && "text-base max-sm:gap-1 max-sm:text-xs/none max-sm:[&_svg]:size-2.5",
                    isCatalog && "text-sm/none"
                )}
            />}
            </div>

            <p className={cn(
                hasDesignLayout ? "font-light text-[#766357]" : "text-sm text-brand-ink/70",
                isHome && "text-base leading-5 max-sm:text-right max-sm:text-xs/none max-sm:wrap-break-word",
                isCatalog && "text-lg leading-none"
            )}>
            من إيدين {product.grandmaName}
            </p>

            <div className={cn("flex items-baseline justify-between border-t pt-3", hasDesignLayout ? "gap-2 border-[#d9c9b5]" : "border-brand-sand", isHome && "max-sm:flex-wrap max-sm:gap-x-1 max-sm:gap-y-0 max-sm:pt-2")}>
            <span className={cn(
                "font-bold",
                isCatalog ? "text-lg leading-none text-[#821d31]" : "text-brand-burgundy",
                isHome && "text-xl leading-[25px] max-sm:text-sm/5",
                !hasDesignLayout && "text-base"
            )}>
                {formatPrice(product.price)}
            </span>
            <span className={cn(
                hasDesignLayout ? "text-[#766357]" : "text-xs text-brand-ink/60",
                isHome && "text-sm leading-5 font-light max-sm:text-[9px]/4",
                isCatalog && "text-[13px] leading-none font-normal"
            )}>{product.unit}</span>
            </div>

            <Button
            type="button"
            asChild={!isUnavailable && !canAdd}
            disabled={isUnavailable}
            aria-busy={busy}
            onClick={canAdd ? () => void add(product.id, { orderType: channel }) : undefined}
            className={cn(
                "relative z-10 mt-auto w-full",
                hasDesignLayout ? "h-[50px] rounded-lg text-xl! leading-none! font-bold! text-[#fbfbfb]!" : "h-10 rounded-lg text-xl leading-none font-bold",
                isHome && "max-sm:mt-2.5 max-sm:h-9 max-sm:rounded-[10px] max-sm:text-xs! max-sm:font-normal!",
                isCatalog && "gap-2.5 bg-brand-burgundy px-6 py-2.5",
                isUnavailable
                    ? "bg-brand-burgundy/20 hover:bg-brand-burgundy/20 disabled:pointer-events-auto disabled:opacity-100"
                    : cn("cursor-pointer", PRIMARY_BUTTON_HOVER)
            )}
            >
            {!isUnavailable && !canAdd ? <Link to={href} {...motion.linkProps} {...prefetch}>عرض التفاصيل</Link> : "أضف إلى السلة"}
            </Button>
        </div>
        </article>
    )
}
