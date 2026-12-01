import { Link } from "react-router-dom"
import { Rating } from "@/components/shared/Rating"
import { Button } from "@/components/ui/button"
import type { GrandmaCardData } from "@/features/grandmas/types"
import { ASSETS } from "@/lib/assets"
import { ROUTES } from "@/lib/routes"

type GrandmaCardProps = {
  grandma: GrandmaCardData
}

export function GrandmaCard({ grandma }: GrandmaCardProps) {
  const href = ROUTES.grandma(grandma.id)

  return (
    <article className="flex h-full flex-col rounded-2xl border border-brand-sand bg-brand-cream p-4 xl:min-h-[430px] xl:justify-center transition-all duration-200 hover:-translate-y-1 hover:border-brand-burgundy/30 hover:shadow-lg hover:shadow-brand-ink/10 motion-reduce:transition-none motion-reduce:hover:translate-y-0">
      <img
        src={grandma.image ?? ASSETS.grandmaIcon}
        alt=""
        loading="lazy"
        className="mx-auto h-28 xl:h-[140px] w-auto object-contain"
      />

      <h3 className="mt-4 text-2xl leading-[29px] font-bold text-brand-ink">
        {grandma.name}
      </h3>
      {grandma.description && (
        <p className="mt-2 text-xl leading-[26px] font-light text-[#766357]">
          {grandma.description}
        </p>
      )}

      {(grandma.rating !== null || grandma.productsCount !== undefined) && (
        <div className="mt-4 flex items-center justify-between border-t border-brand-sand pt-3 text-xl leading-[26px]">
          {grandma.rating !== null ? (
            <Rating
              value={grandma.rating}
              starPosition="left"
              className="font-normal text-brand-burgundy"
            />
          ) : (
            <span />
          )}
          {grandma.productsCount !== undefined && (
            <span className="font-light text-[#766357]">
              {grandma.productsCount} منتج
            </span>
          )}
        </div>
      )}

      <Button
        asChild
        className="mt-4 h-10 w-full cursor-pointer rounded-lg text-xl! leading-none! font-bold! text-[#fbfbfb]! xl:h-[50px]"
      >
        <Link to={href}>تعرّف عليها</Link>
      </Button>
    </article>
  )
}
