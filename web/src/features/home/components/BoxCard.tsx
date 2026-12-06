import { Link } from "react-router-dom"
import { Rating } from "@/components/shared/Rating"
import { ASSETS } from "@/lib/assets"
import { ROUTES } from "@/lib/routes"
import { useFormatPrice } from "@/features/checkout/useFormatPrice"
import { CatalogImageTransition } from "@/shared/motion/CatalogImageTransition"
import { useCatalogCardMotion } from "@/shared/motion/catalog-image"
import type { SeasonBox } from "../types"

type BoxCardProps = {
  box: SeasonBox
  motionSlot: string
}

export function BoxCard({ box, motionSlot }: BoxCardProps) {
  const formatPrice = useFormatPrice()
  const motion = useCatalogCardMotion("box", box.id, motionSlot, box.image)
  return (
    <article className="relative flex h-full flex-col rounded-2xl bg-brand-cream text-start font-sans tracking-normal transition-all duration-200 hover:-translate-y-1 hover:bg-brand-sand/60 hover:shadow-lg hover:shadow-brand-ink/10 motion-reduce:transition-none motion-reduce:hover:translate-y-0">
      <CatalogImageTransition name={motion.name}>
        <img
          src={box.image ?? ASSETS.boxes}
          {...motion.imageEvents}
          alt={box.title}
          loading="lazy"
          decoding="async"
          className="aspect-[308/207] w-full rounded-2xl object-cover"
        />
      </CatalogImageTransition>

      <div className="flex flex-1 flex-col gap-4 px-4.5 pt-2 pb-5 max-sm:gap-2 max-sm:px-2.5 max-sm:pb-3">
        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
          <ul className="flex flex-wrap items-center gap-1.5">
            {box.tags.map((tag) => (
              <li
                key={tag}
                className="rounded-lg bg-brand-sand px-4 py-[7px] text-base leading-none font-normal text-brand-olive max-sm:px-2 max-sm:py-1 max-sm:text-xs/none"
              >
                {tag}
              </li>
            ))}
          </ul>
          <span className="text-xl leading-none font-normal text-brand-burgundy max-sm:text-sm/5">{formatPrice(box.price)}</span>
        </div>

        <h3 className="text-2xl leading-none font-bold text-brand-burgundy max-sm:text-base/5 max-sm:wrap-break-word">
          <Link
            to={ROUTES.box(box.id)}
            {...motion.linkProps}
            className="outline-none after:absolute after:inset-0 after:rounded-2xl focus-visible:after:ring-2 focus-visible:after:ring-brand-burgundy focus-visible:after:ring-inset"
          >
            {box.title}
          </Link>
        </h3>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xl leading-none font-light text-[#766357] max-sm:text-xs/4">
          <span>{box.grandmaName}</span>
          {box.rating !== null && (
            <Rating
              value={box.rating}
              starPosition="left"
              className="gap-1.5 [&_svg]:size-[19px] [&_svg]:fill-current [&_svg]:text-current"
            />
          )}
        </div>

        {box.description && (
          <p className="text-base leading-none font-light text-[#766357] max-sm:text-xs/4 max-sm:wrap-break-word">
            {box.description}
          </p>
        )}
      </div>
    </article>
  )
}
