import type { MouseEventHandler } from "react"
import { Rating } from "@/components/shared/Rating"
import { Button } from "@/components/ui/button"
import { formatPrice } from "@/components/shared/product-detail/detail"
import { ASSETS } from "@/lib/assets"
import { PRIMARY_BUTTON_HOVER } from "@/lib/button-styles"
import { cn } from "@/lib/utils"

import { OCCASION_TRAY } from "./data"

export function OccasionCard({ onAdd }: { onAdd: MouseEventHandler<HTMLButtonElement> }) {
  const tray = OCCASION_TRAY

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-[#d9c9b5] bg-brand-cream text-[#39251e]">
      <div className="relative">
        <img src={ASSETS.dishWarakEnab} alt="" loading="lazy" className="h-47.5 w-full object-cover" />
        <span className="absolute inset-s-2.5 top-3.5 rounded-2xl bg-brand-olive px-4 py-1.25 leading-5 text-white">
          للمناسبات
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-2.5 p-4">
        <div className="flex min-h-9.75 flex-wrap items-center justify-between gap-x-2">
          <h2 className="text-2xl leading-tight font-bold">{tray.name}</h2>
          <Rating value={tray.rating} starPosition="right" className="gap-2 text-sm [&>svg]:size-4.25 [&>svg]:fill-[#c48128] [&>svg]:text-[#c48128]" />
        </div>
        <p className="text-lg leading-5.75 font-light text-[#766357]">
          من إيدين {tray.grandma} · تكفي {tray.servings} شخص
        </p>
        <div className="flex min-h-12.25 items-center justify-between gap-2 border-t border-[#d9c9b5] pt-2.5">
          <span className="text-lg font-bold text-[#821d31]">{formatPrice(tray.price)}</span>
          <span className="text-[13px] text-[#766357]">صينية</span>
        </div>
        <Button type="button" onClick={onAdd} className={cn("mt-auto h-12.5 w-full rounded-[10px] text-xl font-bold text-[#fbfbfb]", PRIMARY_BUTTON_HOVER)}>
          أضف إلى السلة
        </Button>
      </div>
    </article>
  )
}
