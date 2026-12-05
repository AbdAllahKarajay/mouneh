import { Link } from "react-router-dom"
import { ArrowLeft } from "lucide-react"
import { cn } from "@/lib/utils"
import type { CategoryItem } from "../data"

type CategoryCardProps = {
    category: CategoryItem & { href: string }
}

export function CategoryCard({ category }: CategoryCardProps) {
    return (
        <Link
        to={category.href}
        className={cn(
            "group flex h-full items-center justify-between gap-4 rounded-lg px-5 py-7 transition-transform duration-200 hover:-translate-y-1 focus-visible:ring-4 focus-visible:ring-brand-burgundy/30 focus-visible:outline-none max-sm:min-h-[75px] max-sm:rounded-2xl max-sm:px-4 max-sm:py-2 xl:min-h-[180px]",
            category.className
        )}
        >
        <div className="max-sm:font-sans max-sm:tracking-normal">
            <h3 className="text-3xl font-normal max-sm:w-fit max-sm:max-w-full max-sm:text-center max-sm:text-lg/none max-sm:text-[#FAFAFA]">{category.title}</h3>
            {category.description && <p className="mt-2 max-w-xs text-base leading-7 font-light opacity-95 max-sm:mt-1.5 max-sm:max-w-[252px] max-sm:text-right max-sm:text-sm/[17px] max-sm:font-normal max-sm:text-[#FAFAFA] max-sm:opacity-100 xl:text-xl">
            {category.mobileDescription ? <>
                <span className="sm:hidden">{category.mobileDescription}</span>
                <span className="hidden sm:inline">{category.description}</span>
            </> : category.description}
            </p>}
        </div>

        <span
            aria-hidden="true"
            className={cn(
            "flex size-12 shrink-0 items-center justify-center rounded-lg bg-brand-sand transition-transform duration-200 group-hover:-translate-x-1 max-sm:size-7 max-sm:rounded-full xl:size-[60px]",
            category.arrowClassName
            )}
        >
            <ArrowLeft className="size-5 max-sm:stroke-4 xl:size-8" />
        </span>
        </Link>
    )
}
