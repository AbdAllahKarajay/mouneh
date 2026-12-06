import { Info } from "lucide-react"
import { Container } from "@/components/shared/Container"
import { ASSETS } from "@/lib/assets"
import { SubscriptionCard } from "@/features/subscriptions/components/SubscriptionCard"
import { SUBSCRIPTION_SECTIONS } from "@/features/subscriptions/data"
import { useSubscriptionPlans } from "@/features/subscriptions/api"
import { SubscriptionLoading } from "@/features/subscriptions/components/SubscriptionLoading"
import { Skeleton, SkeletonScreen } from "@/shared/ui/Skeleton"

export function SubscriptionsPage() {
  const { data: plans, isPending, refetch } = useSubscriptionPlans()

  if (!plans && !isPending) return <SubscriptionLoading pending={false} retry={() => refetch()} />

  return (
    <div className="min-h-full bg-brand-paper">
      <Container className="flex max-w-[1324px] flex-col gap-8 pt-6 pb-9 md:gap-12 md:pb-[52px]">
        <section className="grid overflow-hidden rounded-lg bg-[#f4e8d7] md:min-h-[240px] md:grid-cols-[52.5%_47.5%] xl:aspect-[1260/287.44]">
          <div className="relative isolate flex flex-col justify-center gap-3.5 px-5 py-7 sm:px-8 xl:ps-[12.25%]">
            <img
              src={ASSETS.subscriptionDecoration}
              srcSet={`${ASSETS.subscriptionDecoration} 380w, ${ASSETS.subscriptionDecorationLarge} 760w`}
              sizes="(min-width: 80rem) 253px, (min-width: 48rem) 24vw, 45vw"
              width={760}
              height={1013}
              fetchPriority="low"
              decoding="async"
              alt=""
              className="pointer-events-none absolute -start-3 top-1/2 -z-10 h-auto w-[min(45%,253px)] -translate-y-1/2 opacity-45"
            />
            <h1 className="text-[28px] leading-tight font-bold text-brand-burgundy lg:text-[36px] xl:text-[40px]">
              اشتراكات مونة... توصل لبيتك
            </h1>
            <p className="text-lg leading-tight font-light text-[#5c473e] lg:text-2xl">
              <span className="block">اختار من خططنا الأسبوعية والموسمية،</span>
              واستمتع بصناديق بيتية متجددة من إعداد جداتنا.
            </p>
          </div>
          <img
            src={ASSETS.subscriptionHero}
            fetchPriority="high"
            alt="صناديق مونة ومرطبانات"
            width={508}
            height={244}
            className="aspect-[508/244] w-full object-cover md:aspect-auto md:h-full"
          />
        </section>

        {SUBSCRIPTION_SECTIONS.map((section) => (
          <section
            key={section.id}
            aria-labelledby={`${section.id}-subscriptions`}
            className={section.id === "weekly" ? "md:pb-[7px]" : undefined}
          >
            <header className="mb-6 space-y-2">
              <h2
                id={`${section.id}-subscriptions`}
                className="pb-0.5 text-[28px] leading-tight text-brand-burgundy md:text-[32px]"
              >
                {section.title}
              </h2>
              <p className="text-lg leading-[22px] font-light text-[#5c473e]">{section.description}</p>
            </header>
            <div className="grid gap-7 sm:grid-cols-2 md:grid-cols-3">
              {plans ? plans.filter((plan) => plan.type === section.id).map((plan) => (
                <SubscriptionCard
                  key={plan.id}
                  plan={plan}
                />
              )) : (
                <SkeletonScreen className="overflow-hidden rounded-2xl border border-brand-sand bg-brand-cream">
                  <Skeleton className="aspect-[399.33/172.03] w-full rounded-none" />
                  <div className="flex min-h-[236px] flex-col items-center gap-2 px-4 pt-3.5 pb-4">
                    <Skeleton className="h-6 w-3/4" />
                    <Skeleton className="h-5 w-1/2" />
                    <Skeleton className="h-16 w-full rounded-xl" />
                    <Skeleton className="h-11 w-full" />
                    <Skeleton className="mt-auto h-[45px] w-full" />
                  </div>
                </SkeletonScreen>
              )}
            </div>
          </section>
        ))}

        <p className="flex items-center gap-2 rounded-lg bg-brand-sand px-5 pt-5 pb-[17px] text-lg leading-[22px] font-light text-[#5c473e]">
          <Info aria-hidden="true" className="size-[18px] shrink-0 text-brand-ink" />
          <span><span className="text-brand-ink">ملاحظة:</span> الأسعار لا تشمل رسوم التوصيل.</span>
        </p>
      </Container>
    </div>
  )
}
