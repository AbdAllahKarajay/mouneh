/**
 * @component NotificationsSkeleton
 * @feature notifications
 * @purpose First-load placeholder shaped like the Figma day label and NotificationCard rows (radius 15, 51px icon box).
 * @used-by NotificationsPage (through QueryGate)
 */
import { Skeleton, SkeletonScreen } from "@/shared/ui/Skeleton"

export function NotificationsSkeleton({ count = 4 }: { count?: number }) {
  return (
    <SkeletonScreen className="flex flex-col gap-3">
      <Skeleton className="h-4 w-14" />
      <ul className="flex flex-col gap-3">
        {Array.from({ length: count }, (_, i) => (
          <li key={i} className="flex items-center gap-4 rounded-[15px] border border-(--b-stroke) bg-brand-cream px-[18px] py-[17px]">
            <Skeleton className="size-[51px] shrink-0 rounded-[14px]" />
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <Skeleton className="h-5 w-2/5" />
              <Skeleton className="h-4 w-4/5" />
              <Skeleton className="h-3 w-16" />
            </div>
          </li>
        ))}
      </ul>
    </SkeletonScreen>
  )
}
