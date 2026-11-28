import { useState } from "react"
import { cn } from "@/lib/utils"
import type { ProductDetail } from "../data"

type ProductGalleryProps = {
    images: ProductDetail["images"]
}

export function ProductGallery({ images }: ProductGalleryProps) {
    const [active, setActive] = useState(0)
    const current = images[active]

    return (
        <div className="flex flex-col gap-3">
        <img
            src={current.src}
            alt={current.alt}
            fetchPriority="high"
            className="aspect-3/2 w-full rounded-2xl object-cover"
        />

        <ul className="flex items-center justify-center gap-3">
            {images.map((image, index) => (
            <li key={image.src}>
                <button
                type="button"
                onClick={() => setActive(index)}
                aria-label={`عرض الصورة ${index + 1} من ${images.length}`}
                aria-pressed={index === active}
                className={cn(
                    "block size-12 overflow-hidden rounded-lg border-2 bg-white p-0.5 outline-none transition-colors focus-visible:ring-2 focus-visible:ring-brand-burgundy/50",
                    index === active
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