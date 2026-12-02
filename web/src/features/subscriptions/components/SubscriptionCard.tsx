import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { formatPrice } from "@/components/shared/product-detail/detail"
import { ROUTES } from "@/lib/routes"
import type { SubscriptionPlanView } from "@/features/subscriptions/types"

const detailsButtonClass = "h-[45px] w-full rounded-[10px] text-xl font-bold text-[#fbfbfb]"

export function SubscriptionCard({ plan }: { plan: SubscriptionPlanView }) {
  return (
    <article className="overflow-hidden rounded-2xl border border-[#dfceb2] bg-brand-cream text-center text-brand-ink">
      <img
        src={plan.cardImage}
        alt=""
        width={323}
        height={139}
        loading="lazy"
        className="aspect-[399.33/172.03] w-full object-cover"
      />
      <div className="flex flex-col gap-2 px-4 pt-3.5 pb-4">
        <h3 className="pb-px text-lg leading-5.75 font-bold">{plan.name}</h3>
        <p className="pb-2.75 leading-5 text-[#801e2c]">من تيتة {plan.grandma.name}</p>
        <div className="rounded-xl bg-brand-sand px-2 py-3 leading-5.25 text-[#5c473e]">
          {plan.type === "weekly" ? (
            <p>عدد التسليمات: {plan.deliveriesLabel.replace(" تسليمات", "")}</p>
          ) : (
            <>
              <p>مدة الاشتراك: {plan.duration === "12 شهراً" ? "سنة" : plan.duration}</p>
              <p>{plan.deliveriesCount} تسليمات ({plan.cadence})</p>
            </>
          )}
        </div>
        <p className="rounded-[7px] bg-brand-sand px-3 pt-3.5 pb-3.25 leading-5 text-brand-burgundy">
          السعر: {formatPrice(plan.price)}
        </p>
        <Button asChild className={detailsButtonClass}>
          <Link to={ROUTES.subscriptionPlan(plan.id)}>
            عرض التفاصيل
            <span className="sr-only"> — {plan.name}</span>
          </Link>
        </Button>
      </div>
    </article>
  )
}
