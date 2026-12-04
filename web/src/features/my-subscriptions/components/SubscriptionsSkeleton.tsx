/**
 * @component SubscriptionListSkeleton, SubscriptionDetailsSkeleton
 * @feature my-subscriptions
 * @purpose First-load placeholders shaped like SubscriptionCard and the subscription details header card.
 * @used-by MySubscriptionsPage, SubscriptionDetailsPage (through QueryGate)
 */
import { Skeleton, SkeletonScreen } from "@/shared/ui/Skeleton"

export function SubscriptionListSkeleton({ count = 2 }: { count?: number }) {
  return (
    <SkeletonScreen>
      <ul className="flex flex-col gap-6">
        {Array.from({ length: count }, (_, i) => (
          <li key={i} className="rounded-[20px] border border-(--b-stroke) bg-brand-cream p-4 sm:px-[18px] sm:py-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex flex-col gap-2.5">
                <Skeleton className="h-5 w-40" />
                <Skeleton className="h-4 w-24" />
              </div>
              <Skeleton className="h-7 w-20 rounded-full" />
            </div>
            <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center">
              <Skeleton className="h-40 w-full shrink-0 rounded-[12px] sm:h-[125px] sm:w-[174px]" />
              <div className="grid flex-1 grid-cols-2 gap-4">
                {Array.from({ length: 4 }, (_, j) => (
                  <div key={j} className="flex flex-col gap-2">
                    <Skeleton className="h-3 w-16" />
                    <Skeleton className="h-4 w-24" />
                  </div>
                ))}
              </div>
            </div>
            <Skeleton className="mt-4 h-2.5 w-full rounded-full" />
          </li>
        ))}
      </ul>
    </SkeletonScreen>
  )
}

export function SubscriptionDetailsSkeleton() {
  return (
    <SkeletonScreen className="flex flex-col gap-5">
      <div className="flex flex-col gap-5 rounded-[19px] border border-(--b-stroke) bg-brand-cream p-4 sm:p-[22px] sm:pt-[27px] lg:flex-row lg:items-center">
        <Skeleton className="h-44 w-full shrink-0 rounded-[12px] lg:h-[168px] lg:w-[234px]" />
        <div className="flex min-w-0 flex-1 flex-col gap-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex flex-col gap-2">
              <Skeleton className="h-6 w-44" />
              <Skeleton className="h-3.5 w-24" />
            </div>
            <Skeleton className="h-8 w-24 rounded-full" />
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {Array.from({ length: 4 }, (_, i) => (
              <div key={i} className="flex flex-col gap-2">
                <Skeleton className="h-3 w-16" />
                <Skeleton className="h-4 w-20" />
              </div>
            ))}
          </div>
          <Skeleton className="h-2.5 w-full rounded-full" />
        </div>
      </div>
      <div className="flex flex-col gap-3 rounded-[19px] border border-(--b-stroke) bg-brand-cream p-4 sm:p-[22px]">
        <Skeleton className="h-5 w-36" />
        {Array.from({ length: 3 }, (_, i) => (
          <Skeleton key={i} className="h-14 rounded-[14px]" />
        ))}
      </div>
    </SkeletonScreen>
  )
}
