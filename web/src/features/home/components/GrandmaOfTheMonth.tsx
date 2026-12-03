import { Link } from "react-router-dom"
import { Rating } from "@/components/shared/Rating"
import { StatusMessage } from "@/components/shared/StatusMessage"
import { Button } from "@/components/ui/button"
import { ASSETS } from "@/lib/assets"
import { ROUTES } from "@/lib/routes"
import { useGrandmaOfTheMonth } from "../api"

export function GrandmaOfTheMonth() {
    const { data: grandma, isError, refetch } = useGrandmaOfTheMonth()

    if (isError && !grandma) return (
        <div className="mt-8">
            <StatusMessage onRetry={() => void refetch()}>تعذّر تحميل جدّة الشهر.</StatusMessage>
        </div>
    )

    if (!grandma) return null

    return (
        <article
        aria-labelledby="grandma-month-title"
        className="mt-8 flex flex-col items-center gap-8 rounded-3xl bg-brand-sand p-6 sm:flex-row sm:items-center sm:gap-10 sm:p-10"
        >
        <div className="flex shrink-0 flex-col items-center gap-3">
            <span className="rounded-lg bg-brand-olive px-3 py-0.5 xl:min-w-40 xl:text-center text-xs font-bold whitespace-nowrap text-brand-cream">
            جدة الشهر
            </span>
            <img
            src={grandma.image ?? ASSETS.grandmaKitchen}
            alt={grandma.image ? grandma.name : "الجدة تقطّع الخضار في مطبخها"}
            loading="lazy"
            className="size-40 rounded-lg object-cover object-[50%_20%] md:size-44 xl:size-50"
            />
        </div>

        <div className="flex-1">
            <div className="flex flex-wrap items-center gap-4">
            <h3
                id="grandma-month-title"
                className="text-[32px] font-bold text-brand-burgundy"
            >
                {grandma.name}
            </h3>
            {grandma.rating !== null && (
                <Rating
                value={grandma.rating}
                starPosition="left"
                className="text-[24px] font-bold text-brand-ink"
                />
            )}
            </div>

            {grandma.story && (
            <p className="mt-3 text-[24px] leading-8 text-[#5C473E]/85">
                {grandma.story}
            </p>
            )}

            <Button
            asChild
            className="mt-6 h-10 cursor-pointer rounded-lg px-6 text-[20px] font-bold"
            >
            <Link to={ROUTES.grandma(grandma.id)}>تعرف عليها</Link>
            </Button>
        </div>
        </article>
    )
}
