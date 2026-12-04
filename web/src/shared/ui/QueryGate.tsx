/**
 * @component QueryGate
 * @module shared/ui
 * @purpose Shows a loading placeholder, or an error with retry, until every given query has data.
 * @rules - Data already on screen stays there when a background refetch fails or runs (no skeleton flash on cached data).
 *        - `skeleton`: the screen-shaped placeholder (shared/ui/Skeleton + the feature skeletons); a number = that many
 *          plain cards; omitted = three lines. First load only.
 * @used-by checkout steps, account / orders / notifications / subscriptions pages
 */
import type { ReactNode } from "react"
import { FormAlert, SubmitButton } from "./feedback"
import { Skeleton, SkeletonScreen } from "./Skeleton"

type Query = { isPending: boolean; isError: boolean; data?: unknown; refetch: () => unknown }

const L = { error: "تعذّر تحميل البيانات.", retry: "إعادة المحاولة" }

type QueryGateProps = { queries: Query[]; skeleton?: number | ReactNode; children: () => ReactNode }

export function QueryGate({ queries, skeleton, children }: QueryGateProps) {
  const failed = queries.filter((q) => q.isError && q.data === undefined)
  if (failed.length) {
    return (
      <div className="flex flex-col items-start gap-3 py-4">
        <FormAlert className="w-full">{L.error}</FormAlert>
        <SubmitButton type="button" className="w-fit" onClick={() => failed.forEach((q) => void q.refetch())}>
          {L.retry}
        </SubmitButton>
      </div>
    )
  }
  if (queries.some((q) => q.isPending)) {
    if (typeof skeleton === "number") {
      return (
        <SkeletonScreen className="flex flex-col gap-3">
          {Array.from({ length: Math.min(skeleton, 5) }, (_, i) => (
            <Skeleton key={i} className="h-[112px] rounded-[18px]" />
          ))}
        </SkeletonScreen>
      )
    }
    return (
      skeleton ?? (
        <SkeletonScreen className="flex flex-col gap-3 py-2">
          <Skeleton className="h-5 w-1/3" />
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-4 w-1/2" />
        </SkeletonScreen>
      )
    )
  }
  return children()
}
