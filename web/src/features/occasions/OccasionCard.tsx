import type { MouseEventHandler, Ref } from "react"
import { Link } from "react-router-dom"
import type { Schemas } from "@/api/contract"
import { Rating } from "@/components/shared/Rating"
import { Button } from "@/components/ui/button"
import { useFormatPrice } from "@/features/checkout/useFormatPrice"
import { useProductPrefetch } from "@/features/products/useProductPrefetch"
import { ROUTES } from "@/lib/routes"
import { PRIMARY_BUTTON_HOVER } from "@/lib/button-styles"
import { cn } from "@/lib/utils"
import { CatalogImageTransition } from "@/shared/motion/CatalogImageTransition"
import { useCatalogCardMotion } from "@/shared/motion/catalog-image"

export function OccasionCard({ product, onAdd, endRef, motionSlot }: { product: Schemas["Product"]; onAdd: MouseEventHandler<HTMLButtonElement>; endRef?: Ref<HTMLElement>; motionSlot: string }) {
  const formatPrice = useFormatPrice()
  const prefetch = useProductPrefetch(product.id, product.is_box)
  const src = product.images[0]?.image_url
  const motion = useCatalogCardMotion(product.is_box ? "box" : "product", product.id, motionSlot, src)
  return (
    <article ref={endRef} className="flex flex-col overflow-hidden rounded-2xl border border-[#d9c9b5] bg-brand-cream text-[#39251e]">
      <div className="relative">
        <CatalogImageTransition name={motion.name}>
          <img src={src} {...motion.imageEvents} alt="" loading="lazy" decoding="async" className="h-47.5 w-full object-cover" />
        </CatalogImageTransition>
        <span className="absolute inset-s-2.5 top-3.5 rounded-2xl bg-brand-olive px-4 py-1.25 leading-5 text-white">
          للمناسبات
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-2.5 p-4">
        <div className="flex min-h-9.75 flex-wrap items-center justify-between gap-x-2">
          <h2 className="text-2xl leading-tight font-bold"><Link to={product.is_box ? ROUTES.box(product.id) : ROUTES.product(product.id)} {...motion.linkProps} {...prefetch}>{product.name}</Link></h2>
          {product.rating_avg != null && <Rating value={product.rating_avg} starPosition="right" className="gap-2 text-sm [&>svg]:size-4.25 [&>svg]:fill-[#c48128] [&>svg]:text-[#c48128]" />}
        </div>
        <p className="text-lg leading-5.75 font-light text-[#766357]">
          من إيدين {product.grandma.name}
        </p>
        <div className="flex min-h-12.25 items-center justify-between gap-2 border-t border-[#d9c9b5] pt-2.5">
          <span className="text-lg font-bold text-[#821d31]">{formatPrice(product.price)}</span>
          <span className="text-[13px] text-[#766357]">{product.sale_unit}</span>
        </div>
        <Button type="button" onClick={onAdd} disabled={product.availability === "unavailable"} className={cn("mt-auto h-12.5 w-full rounded-lg text-xl font-bold text-[#fbfbfb]", PRIMARY_BUTTON_HOVER)}>
          أضف إلى السلة
        </Button>
      </div>
    </article>
  )
}
