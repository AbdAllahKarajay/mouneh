import { Container } from "@/components/shared/Container"
import { Skeleton } from "@/components/ui/skeleton"

export function RouteLoading() {
  return (
    <Container className="space-y-6 py-10" role="status">
      <span className="sr-only">جارٍ تحميل الصفحة</span>
      <Skeleton aria-hidden="true" className="h-8 w-48 max-w-full" />
      <Skeleton aria-hidden="true" className="h-48 w-full" />
    </Container>
  )
}
