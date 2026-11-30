/**
 * @component BrandLogo
 * @feature app
 * @purpose Official «مونة الجدّات» logo (src/assets/brand/logo.svg), shown with no background.
 * @props size: "sm" (sidebar) | "lg" (login); className.
 * @rules - The SVG file is not modified. It is inlined so CSS can recolor only the Cream
 *          wordmark («مونة») with the Burgundy `primary` token, which keeps it readable on the
 *          light Ivory / Cream backgrounds (see `.brand-logo` in index.css). The grandma
 *          illustration keeps its original colors.
 *        - Trusted local asset only (bundled at build time), never user content.
 * @used-by AppSidebar, LoginPage
 */
import logoSvg from "@/assets/brand/logo.svg?raw"
import { appLabels } from "@/app/labels"
import { cn } from "@/lib/utils"

const sizes = {
  sm: "h-9",
  lg: "h-16",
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
      role="img"
      aria-label={appLabels.brandName}
      className={cn("brand-logo inline-flex shrink-0 items-center", sizes[size], className)}
      dangerouslySetInnerHTML={{ __html: logoSvg }}
    />
  )
}
