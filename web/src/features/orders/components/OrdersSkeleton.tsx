/**
 * @component OrderListSkeleton, OrderDetailsSkeleton
 * @feature orders
 * @purpose First-load placeholders shaped like OrderCard (OrdersPage) and the order details page.
 * @rules Same grid and breakpoints as the real cards (2 columns, the table row from xl), so nothing moves on arrival.
 * @used-by OrdersPage, OrderDetailsPage (through QueryGate)
 */
import { Skeleton, SkeletonCard, SkeletonScreen } from "@/shared/ui/Skeleton"

function Cell() {
  return (
    <div className="flex flex-col items-center gap-2.5 xl:border-s xl:border-(--b-stroke) xl:px-3">
      <Skeleton className="h-3 w-16" />
      <Skeleton className="h-4 w-20" />
    </div>
  )
}

export function OrderListSkeleton({ count = 3 }: { count?: number }) {
  return (
    <SkeletonScreen>
      <ul className="flex flex-col gap-2.5">
        {Array.from({ length: Math.min(count, 5) }, (_, i) => (
          <li
            key={i}
            className="grid grid-cols-2 items-center gap-x-3 gap-y-5 rounded-[18px] border border-(--b-stroke) bg-brand-cream p-3 xl:grid-cols-[110px_1.15fr_1.1fr_1.25fr_1.15fr_auto]"
          >
            <div className="flex items-center gap-2 max-xl:col-span-2 max-xl:justify-between xl:flex-col">
              <Skeleton className="h-[76px] w-[108px] rounded-[12px] xl:w-full" />
              <Skeleton className="h-6 w-16 rounded-full" />
            </div>
            <Cell />
            <Cell />
            <Cell />
            <Cell />
            <Skeleton className="h-[46px] rounded-full max-xl:col-span-2 xl:w-32" />
          </li>
        ))}
      </ul>
    </SkeletonScreen>
  )
}

export function OrderDetailsSkeleton() {
  return (
    <SkeletonScreen className="flex flex-col gap-[13px]">
      <div className="grid grid-cols-2 gap-y-5 rounded-[20px] border border-(--b-stroke) bg-brand-cream px-3 py-5 sm:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="flex flex-col items-center gap-2">
            <Skeleton className="h-3 w-14" />
            <Skeleton className="h-4 w-20" />
          </div>
        ))}
      </div>
      <SkeletonCard className="rounded-[20px]">
        <Skeleton className="h-5 w-32" />
        <div className="mt-5 flex items-center justify-between gap-2">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="size-10 shrink-0 rounded-full" />
          ))}
        </div>
      </SkeletonCard>
      <div className="grid items-start gap-x-4 gap-y-[13px] xl:grid-cols-[minmax(0,617fr)_minmax(0,426fr)]">
        <SkeletonCard className="flex flex-col gap-4 rounded-[20px]">
          <Skeleton className="h-5 w-28" />
          {Array.from({ length: 2 }, (_, i) => (
            <div key={i} className="flex items-center gap-3">
              <Skeleton className="size-[62px] shrink-0 rounded-[12px]" />
              <div className="flex flex-1 flex-col gap-2">
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-3 w-1/4" />
              </div>
              <Skeleton className="h-4 w-20" />
            </div>
          ))}
        </SkeletonCard>
        <div className="flex flex-col gap-[13px]">
          {Array.from({ length: 2 }, (_, i) => (
            <SkeletonCard key={i} className="flex flex-col gap-3 rounded-[20px]">
              <Skeleton className="h-5 w-24" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-4/5" />
            </SkeletonCard>
          ))}
        </div>
      </div>
    </SkeletonScreen>
  )
}
