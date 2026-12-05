import * as React from "react"
import { Link } from "react-router-dom"
import { Star } from "lucide-react"
import { ROUTES } from "@/lib/routes"
import { cn } from "@/lib/utils"
import { useFormatPrice } from "@/features/checkout/useFormatPrice"
import type { DetailSummaryData } from "./detail"

type DetailSummaryProps = {
  item: DetailSummaryData
  className?: string
  facts?: React.ReactNode
  children?: React.ReactNode
}

export function DetailSummary({ item, className, facts, children }: DetailSummaryProps) {
  const formatPrice = useFormatPrice()
  return (
    <section
      aria-labelledby="detail-title"
      className={cn("flex flex-col gap-4", className)}
    >
      {item.badge && <span className="self-start rounded-md bg-brand-sand px-3 py-1 text-sm font-bold text-brand-burgundy">
        {item.badge}
      </span>}

      <h1
        id="detail-title"
        className="text-4xl leading-none font-bold text-[#39271E]"
      >
        {item.name}
      </h1>

      <div className="flex items-center gap-3">
        {item.grandma.image && <img
          src={item.grandma.image}
          alt=""
          className="size-12 rounded-lg object-cover"
        />}
        <p className="text-2xl leading-none font-bold text-[#5C473E]">
          من مطبخ{" "}
          <Link
            to={ROUTES.grandma(item.grandma.id)}
            className="hover:underline"
          >
            {item.grandma.name}
          </Link>
        </p>
      </div>

      {item.rating != null && <div
        role="img"
        aria-label={`التقييم ${item.rating.toFixed(1)} من 5`}
        className="flex items-center gap-2"
      >
        <span aria-hidden="true" className="flex gap-0.5">
          {Array.from({ length: 5 }, (_, i) => (
            <Star
              key={i}
              className="size-3.5 fill-brand-orange text-brand-orange"
            />
          ))}
        </span>
        <span
          aria-hidden="true"
          className="font-[Tahoma,sans-serif] text-base leading-7 font-bold text-[#23180D]"
        >
          {item.rating.toFixed(1)}
        </span>
        {item.reviewsCount != null && <span
          aria-hidden="true"
          className="text-base leading-none font-light text-[#767676]"
        >
          ({item.reviewsCount} تقييم)
        </span>}
      </div>}

      <p className="flex items-baseline gap-2 text-[#843B3C]">
        <span className="text-2xl leading-none font-normal">
          {formatPrice(item.price)}
        </span>
        <span className="font-[Tahoma,sans-serif] text-base leading-7 font-normal">
          / {item.unit}
        </span>
      </p>

      <p className="text-lg leading-7 font-light text-[#5C473E]">
        {item.description}
      </p>

      {facts ?? (item.facts.length > 0 && <ul className="flex flex-wrap gap-4">
        {item.facts.map((fact) => (
          <li
            key={fact.label}
            className="flex min-h-[51px] max-w-full items-center gap-1 rounded-lg border border-[#dfceb2] bg-brand-cream p-3 font-sans first:min-w-[176px]"
          >
            <span className="text-xl leading-none font-normal text-brand-olive">
              {fact.label} :
            </span>
            <span className="text-sm leading-5 font-normal text-brand-ink">
              {fact.value}
            </span>
          </li>
        ))}
      </ul>)}

      {children}
    </section>
  )
}
