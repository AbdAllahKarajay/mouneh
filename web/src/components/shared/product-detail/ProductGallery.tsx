import { useState } from "react"
import { cn } from "@/lib/utils"
import { CatalogImageTransition } from "@/shared/motion/CatalogImageTransition"
import { useReducedMotion } from "@/shared/motion/useReducedMotion"
import type { DetailImage } from "./detail"

type ProductGalleryProps = {
  images: readonly DetailImage[]
  imageTransitionName?: string
  layout?: "default" | "box"
}

export function ProductGallery({ images, imageTransitionName, layout = "default" }: ProductGalleryProps) {
  const [active, setActive] = useState(0)
  const [failedSource, setFailedSource] = useState<string>()
  const reducedMotion = useReducedMotion()
  const activeIndex = active < images.length ? active : 0
  const current = images[activeIndex]
  if (!current) return null
  const name = !reducedMotion && activeIndex === 0 && current.src !== failedSource
    ? imageTransitionName
    : undefined

  return (
    <div className="flex flex-col gap-3">
      <CatalogImageTransition name={name}>
        <img
          src={current.src}
          alt={current.alt}
          fetchPriority="high"
          onError={() => setFailedSource(current.src)}
          className={cn("w-full rounded-2xl object-cover", layout === "box" ? "aspect-[423/221]" : "aspect-3/2")}
        />
      </CatalogImageTransition>

      <ul dir="rtl" className="flex flex-wrap items-center justify-start gap-3">
        {images.map((image, index) => (
          <li key={index} className={layout === "box" ? "w-[calc((100%-2.25rem)/4)] max-w-[116px]" : undefined}>
            <button
              type="button"
              onClick={() => setActive(index)}
              aria-label={`عرض الصورة ${index + 1} من ${images.length}`}
              aria-pressed={index === activeIndex}
              className={cn(
                "block cursor-pointer overflow-hidden rounded-lg border-2 bg-white p-0.5 outline-none transition-colors focus-visible:ring-2 focus-visible:ring-brand-burgundy/50",
                layout === "box" ? "aspect-[7/5] w-full" : "size-12",
                index === activeIndex
                  ? "border-brand-burgundy"
                  : "border-brand-sand hover:border-brand-burgundy/40"
              )}
            >
              <img
                src={image.src}
                alt=""
                loading="lazy"
                className="size-full rounded-md object-cover"
              />
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
