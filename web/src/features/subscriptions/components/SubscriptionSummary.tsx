import { CalendarDays, LockKeyhole, MapPin, Package, Truck } from "lucide-react"
import type { components } from "@/shared/types/api/schema"
import { useFormatPrice } from "@/features/checkout/useFormatPrice"
import { toSubscriptionPlanView } from "@/features/subscriptions/mappers"
import type { SubscriptionPlanView } from "@/features/subscriptions/types"

const headingClass = "flex items-center gap-2.5 text-2xl leading-none font-bold text-brand-burgundy"
const hintClass = "text-base leading-none font-light text-[#766357]"

type SummaryProps =
  | { plan: SubscriptionPlanView; deliveryFee?: number; subscription?: never }
  | { subscription: components["schemas"]["Subscription"]; plan?: never; deliveryFee?: never }

export function SubscriptionSummary(props: SummaryProps) {
  const formatPrice = useFormatPrice()
  const { subscription } = props
  const plan = subscription ? toSubscriptionPlanView(subscription.plan) : props.plan
  const subtotal = subscription?.subtotal ?? plan.price
  const shipping = subscription?.fee_amount ?? (props.deliveryFee == null ? undefined : plan.deliveriesCount * props.deliveryFee)
  const total = subscription?.total_price ?? (shipping == null ? undefined : subtotal + shipping)
  const facts = [
    { icon: CalendarDays, label: "مدة الاشتراك", value: plan.duration },
    { icon: Package, label: "عدد التسليمات", value: plan.deliveriesQuantity },
    { icon: Truck, label: "دورية التسليم", value: plan.cadence },
  ]

  return (
    <aside aria-labelledby="subscription-summary-title" className="overflow-hidden rounded-2xl border border-[#dfceb2] bg-brand-cream">
      <h2 id="subscription-summary-title" className={`${headingClass} bg-brand-sand px-[22px] py-[18px]`}>
        <Package aria-hidden="true" className="size-[22px]" />
        ملخص الاشتراك
      </h2>
      <div className="space-y-[18px] p-[22px]">
        <div className="flex items-center gap-[18px]">
          {plan.coverImage && <img src={plan.coverImage} alt="" className="aspect-[145/121] w-[34%] rounded-lg object-cover" />}
          <div className="min-w-0 space-y-2">
            <h3 className="text-2xl leading-none font-bold">{plan.name}</h3>
            <p className="flex items-center gap-2 text-base leading-none font-light">
              {plan.grandma.avatar && <img src={plan.grandma.avatar} alt="" className="size-7 shrink-0 rounded-lg object-cover" />}
              من مطبخ تيتة {plan.grandma.name}
            </p>
            <p className="w-fit rounded-lg bg-[#e5ead4] px-3 py-[5px] text-base leading-none text-brand-olive">{plan.badge}</p>
          </div>
        </div>
        <dl className="space-y-2 border-y border-[#dfceb2] py-[18px] text-lg leading-none font-light">
          {facts.map(({ icon: Icon, label, value }) => (
            <SummaryFact key={label} icon={Icon} label={label}>{value}</SummaryFact>
          ))}
          {subscription && <>
            <SummaryFact icon={CalendarDays} label="تاريخ بداية الاشتراك"><bdi>{subscription.start_date}</bdi></SummaryFact>
            <SummaryFact icon={MapPin} label="عنوان التوصيل">{subscription.address.city}، {subscription.address.street}</SummaryFact>
          </>}
        </dl>
        <dl className="space-y-2.5 text-xl leading-none">
          <div className="flex justify-between gap-2"><dt>سعر الاشتراك</dt><dd>{formatPrice(subtotal)}</dd></div>
          <div className="flex justify-between gap-2"><dt>رسوم التوصيل</dt><dd>{shipping == null ? "تُحدّد عند إنشاء الاشتراك" : formatPrice(shipping)}</dd></div>
        </dl>
        {!subscription && props.deliveryFee != null && <p dir="rtl" className={`${hintClass} text-end`}>{plan.deliveriesQuantity} × {formatPrice(props.deliveryFee)} لكل تسليمة</p>}
        <div className="flex min-h-[55px] items-center justify-between gap-2 rounded-lg bg-brand-olive/10 p-[15px] text-xl leading-tight font-bold text-brand-burgundy">
          <span>المبلغ الإجمالي</span>
          <span>{total == null ? "يُحدّد عند إنشاء الاشتراك" : formatPrice(total)}</span>
        </div>
        <p className="flex items-center justify-center gap-2 text-[13px] text-[#766357]">
          <LockKeyhole aria-hidden="true" className="size-[18px]" />
          دفع إلكتروني كامل قبل التفعيل
        </p>
      </div>
    </aside>
  )
}

function SummaryFact({ icon: Icon, label, children }: {
  icon: typeof CalendarDays
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="flex items-center justify-between gap-2">
      <dt className="flex shrink-0 items-center gap-2.5"><Icon aria-hidden="true" className="size-[22px] text-brand-olive" />{label}</dt>
      <dd className="text-end text-[#5c473e]">{children}</dd>
    </div>
  )
}
