/**
 * @component QueryGate
 * @module shared/ui
 * @purpose Shows loading, or an error with retry, until every given query has data.
 * @rules Data already on screen stays there when a background refetch fails. `skeleton` = number of placeholder cards
 *        (first load only); without it a small spinner is shown.
 * @used-by checkout steps, account / orders / notifications pages
 */
import type { ReactNode } from "react"
import { LoaderCircle } from "lucide-react"
import { FormAlert, SubmitButton } from "./feedback"

type Query = { isPending: boolean; isError: boolean; data?: unknown; refetch: () => unknown }

const L = { loading: "جاري التحميل…", error: "تعذّر تحميل البيانات.", retry: "إعادة المحاولة" }

type QueryGateProps = { queries: Query[]; skeleton?: number; children: () => ReactNode }

export function QueryGate({ queries, skeleton = 0, children }: QueryGateProps) {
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
    if (skeleton > 0) {
      return (
        <div role="status" aria-label={L.loading} className="flex flex-col gap-3">
          {Array.from({ length: Math.min(skeleton, 5) }, (_, i) => (
            <div key={i} className="h-[112px] rounded-[18px] bg-brand-sand/60 motion-safe:animate-pulse" />
          ))}
        </div>
      )
    }
    return (
      <p role="status" className="flex items-center gap-2 py-4 text-base font-light text-(--b-text-soft)">
        <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />
        {L.loading}
      </p>
    )
  }
  return children()
}
