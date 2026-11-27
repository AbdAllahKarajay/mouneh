/**
 * @component BrandLogo
 * @feature app
 * @purpose Official «مونة الجدّات» logo (src/assets/brand/logo.svg) on a dark badge.
 * @props size: "sm" (sidebar) | "lg" (login); className.
 * @rules The logo artwork uses Cream text + Burgundy illustration, so it is always shown on
 *        the dark (foreground / Dark Brown) token for contrast. Artwork colors are not changed.
 * @used-by AppSidebar, LoginPage
 */
import logoUrl from "@/assets/brand/logo.svg"
import { appLabels } from "@/app/labels"
import { cn } from "@/lib/utils"

const sizes = {
  sm: "h-9 px-1.5",
  lg: "h-14 px-3",
} as const

export function BrandLogo({
  size = "sm",
  className,
}: {
  size?: keyof typeof sizes
  className?: string
}) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-lg bg-foreground py-1",
        sizes[size],
        className
      )}
    >
      <img src={logoUrl} alt={appLabels.brandName} className="h-full w-auto" />
    </span>
  )
}
