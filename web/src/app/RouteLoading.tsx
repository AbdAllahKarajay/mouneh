import { Container } from "@/components/shared/Container"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"
import { useLocation } from "react-router-dom"

export function RouteLoading() {
  const { pathname } = useLocation()
  const reserveMainSpace = /^\/(?:products(?:\/(?:boxes\/)?[^/]+)?|grandmas(?:\/[^/]+)?|shipping|about|events|subscriptions(?:\/[^/]+)?)\/?$/i.test(pathname)

  return (
    <Container className={cn("space-y-6 py-10", reserveMainSpace && "min-h-svh")} role="status">
      <span className="sr-only">جارٍ تحميل الصفحة</span>
      <Skeleton aria-hidden="true" className="h-8 w-48 max-w-full" />
      <Skeleton aria-hidden="true" className="h-48 w-full" />
    </Container>
  )
}
