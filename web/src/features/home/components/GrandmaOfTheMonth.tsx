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
        <div className="mt-8 max-sm:mt-6">
            <StatusMessage onRetry={() => void refetch()}>تعذّر تحميل جدّة الشهر.</StatusMessage>
        </div>
    )

    if (!grandma) return null

    return (
        <article
        aria-labelledby="grandma-month-title"
        className="mt-8 flex flex-col items-center gap-8 rounded-3xl bg-brand-sand p-6 max-sm:-mx-4 max-sm:mt-6 max-sm:gap-4 max-sm:px-8 max-sm:text-center sm:flex-row sm:items-center sm:gap-10 sm:p-10"
        >
        <div className="flex shrink-0 flex-col items-center gap-3 max-sm:gap-[22px]">
            <span className="rounded-lg bg-brand-olive px-3 py-0.5 text-xs font-bold whitespace-nowrap text-brand-cream max-sm:inline-flex max-sm:h-4 max-sm:w-[84px] max-sm:items-center max-sm:justify-center max-sm:rounded-full max-sm:bg-brand-olive/15 max-sm:font-normal max-sm:text-brand-olive xl:inline-flex xl:h-7 xl:w-[104px] xl:items-center xl:justify-center xl:rounded-[60px] xl:bg-brand-olive/15 xl:px-2 xl:py-1 xl:text-center xl:font-sans xl:text-base/none xl:font-normal xl:tracking-normal xl:text-brand-olive">
            جدّة الشهر
            </span>
            <img
            src={grandma.image ?? ASSETS.grandmaKitchen}
            alt={grandma.image ? grandma.name : "الجدة تقطّع الخضار في مطبخها"}
            loading="lazy"
            className="size-40 rounded-lg object-cover object-[50%_20%] max-sm:size-[136px] max-sm:rounded-full md:size-44 xl:size-50 xl:rounded-full"
            />
        </div>

        <div className="flex-1">
            <div className="flex flex-wrap items-center gap-4 max-sm:justify-center max-sm:gap-2">
            <h3
                id="grandma-month-title"
                className="text-[32px] font-bold text-brand-burgundy max-sm:text-right max-sm:font-sans max-sm:text-xl/none max-sm:font-normal max-sm:tracking-normal"
            >
                {grandma.name}
            </h3>
            {grandma.rating !== null && (
                <Rating
                value={grandma.rating}
                starPosition="left"
                className="text-[24px] font-bold text-brand-ink max-sm:text-sm/5"
                />
            )}
            </div>

            {grandma.story && (
            <p className="mt-3 text-[24px] leading-8 text-[#5C473E]/85 max-sm:mx-auto max-sm:max-w-[270px] max-sm:text-center max-sm:font-sans max-sm:text-sm/[17px] max-sm:font-light max-sm:wrap-break-word max-sm:tracking-normal max-sm:text-[#5C473E]">
                {grandma.story}
            </p>
            )}

            <Button
            asChild
            className="mt-6 h-10 cursor-pointer rounded-lg px-6 text-[20px] font-bold max-sm:mt-4 max-sm:h-[38px] max-sm:rounded-[10px] max-sm:text-sm/none"
            >
            <Link to={ROUTES.grandma(grandma.id)}>تعرف عليها</Link>
            </Button>
        </div>
        </article>
    )
}
