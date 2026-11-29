import { Link } from "react-router-dom"
import { ROUTES } from "@/lib/routes"
import type { GrandmaDetail } from "../data"
import { AudioStory } from "./AudioStory"
import { StarRow } from "./StarRow"

type GrandmaStoryProps = {
  grandma: GrandmaDetail
}

export function GrandmaStory({ grandma }: GrandmaStoryProps) {
  return (
    <div className="flex flex-col gap-6 p-6 lg:p-8">
      <section aria-labelledby="story-title">
        {/* 24px / 400 / #7A1F2B */}
        <h2
          id="story-title"
          className="text-2xl leading-none font-normal text-brand-burgundy"
        >
          حكاياتها
        </h2>
        {/* 20px / 300 / #766357 */}
        <p className="mt-4 text-xl leading-8 font-light text-[#766357]">
          {grandma.story}
        </p>
      </section>

      <AudioStory audio={grandma.audio} />

      <section aria-labelledby="recipes-title">
        <h2
          id="recipes-title"
          className="text-2xl leading-none font-normal text-brand-burgundy"
        >
          أشهر وصفاتها
        </h2>

        <ul className="mt-4 grid grid-cols-3 gap-3">
          {grandma.topRecipes.map((recipe) => (
            <li key={recipe.id}>
              <Link
                to={ROUTES.product(recipe.productId)}
                className="flex h-full cursor-pointer flex-col items-center justify-center gap-2 rounded-xl bg-brand-olive px-2 py-3 text-center transition-colors outline-none hover:bg-[#4d5b31] focus-visible:ring-2 focus-visible:ring-brand-olive/50"
              >
                {/* 24px / 300 / #EFE3CF */}
                <span className="text-2xl leading-tight font-light wrap-break-word text-brand-sand">
                  {recipe.name}
                </span>
                <span className="flex items-center gap-1.5">
                  <StarRow className="size-3" />
                  {/* Tahoma / 700 / 16px / lh 28px / #23180D */}
                  <span className="font-[Tahoma,sans-serif] text-base leading-7 font-bold text-[#23180D]">
                    {recipe.rating.toFixed(1)}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}