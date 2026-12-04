/**
 * @component NotificationsSkeleton
 * @feature notifications
 * @purpose First-load placeholder shaped like the day heading and NotificationCard rows.
 * @used-by NotificationsPage (through QueryGate)
 */
import { Skeleton, SkeletonScreen } from "@/shared/ui/Skeleton"

export function NotificationsSkeleton({ count = 4 }: { count?: number }) {
  return (
    <SkeletonScreen>
      <Skeleton className="mb-2.5 h-3.5 w-14" />
      <ul className="flex flex-col gap-2.5">
        {Array.from({ length: count }, (_, i) => (
          <li key={i} className="flex items-start gap-3 rounded-[16px] border border-(--b-stroke) bg-brand-cream p-3.5">
            <Skeleton className="size-12 shrink-0 rounded-[14px]" />
            <div className="flex min-w-0 flex-1 flex-col gap-2 pt-1">
              <Skeleton className="h-4 w-2/5" />
              <Skeleton className="h-3.5 w-4/5" />
            </div>
            <Skeleton className="h-3 w-10" />
          </li>
        ))}
      </ul>
    </SkeletonScreen>
  )
}
