/**
 * @component Skeleton, SkeletonScreen, SkeletonCard, SkeletonChoices, SkeletonFields
 * @module shared/ui
 * @purpose Loading placeholders shaped like the content they stand for (Part B screens), in the site's sand / cream.
 * @rules - Skeleton is one block; size it with the same classes as the real element so nothing jumps on arrival.
 *        - The pulse runs only with motion allowed (motion-safe); with reduced motion the blocks stay still.
 *        - SkeletonScreen is the one live region ("جاري التحميل…" for screen readers); the blocks are hidden from them.
 *        - Shown only on a first load (QueryGate): a background refetch keeps the real content on screen.
 *        - The site has one light theme; the blocks use its tokens, so a future theme follows them.
 * @used-by QueryGate and the feature skeletons (orders, notifications, subscriptions, addresses, checkout steps)
 */
import "@/shared/styles/b-tokens.css"
import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

const LOADING = "جاري التحميل…"

export function Skeleton({ className }: { className?: string }) {
  return <span aria-hidden="true" className={cn("block rounded-[8px] bg-brand-sand/70 motion-safe:animate-pulse", className)} />
}

export function SkeletonScreen({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div role="status" aria-busy="true" className={className}>
      <span className="sr-only">{LOADING}</span>
      {children}
    </div>
  )
}

/** The cream bordered card every account list uses. */
export function SkeletonCard({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("rounded-[18px] border border-(--b-stroke) bg-brand-cream p-[18px]", className)}>{children}</div>
}

/** Radio-card rows of the checkout steps (addresses, payment methods, zones). */
export function SkeletonChoices({ count = 3, className }: { count?: number; className?: string }) {
  return (
    <SkeletonScreen className={cn("flex flex-col gap-3", className)}>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="flex min-h-[64px] items-center gap-3 rounded-[16px] border border-(--b-stroke) bg-(--b-field) px-4">
          <Skeleton className="size-5 shrink-0 rounded-full" />
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <Skeleton className="h-4 w-2/5" />
            <Skeleton className="h-3 w-3/5" />
          </div>
        </div>
      ))}
    </SkeletonScreen>
  )
}

/** Label + 52px field rows of the checkout forms (gift, shipping, event details). */
export function SkeletonFields({ count = 3, className }: { count?: number; className?: string }) {
  return (
    <SkeletonScreen className={cn("grid gap-4 sm:grid-cols-2", className)}>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="flex min-w-0 flex-col gap-2">
          <Skeleton className="h-[18px] w-24" />
          <Skeleton className="h-[52px] rounded-[10px]" />
        </div>
      ))}
    </SkeletonScreen>
  )
}
