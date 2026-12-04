/**
 * @component AddressesSkeleton
 * @feature account
 * @purpose First-load placeholder shaped like the address cards of AddressesPage.
 * @used-by AddressesPage (through QueryGate)
 */
import { Skeleton, SkeletonScreen } from "@/shared/ui/Skeleton"

export function AddressesSkeleton({ count = 2 }: { count?: number }) {
  return (
    <SkeletonScreen>
      <ul className="flex flex-col gap-4">
        {Array.from({ length: count }, (_, i) => (
          <li key={i} className="flex items-start gap-4 rounded-[18px] border border-(--b-stroke) bg-brand-cream p-[18px]">
            <Skeleton className="size-[50px] shrink-0 rounded-[12px]" />
            <div className="flex min-w-0 flex-1 flex-col gap-2.5">
              <Skeleton className="h-5 w-32" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </div>
            <div className="flex gap-2">
              <Skeleton className="h-9 w-16 rounded-[10px]" />
              <Skeleton className="h-9 w-14 rounded-[10px]" />
            </div>
          </li>
        ))}
      </ul>
    </SkeletonScreen>
  )
}
