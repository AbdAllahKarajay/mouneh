import { Container } from "@/components/shared/Container"
import { Button } from "@/components/ui/button"

export function SubscriptionLoading({ pending, retry }: { pending: boolean, retry: () => void }) {
  const messageClass = "rounded-2xl border border-brand-sand bg-white/60 p-10 text-center text-brand-ink/70"

  return (
    <Container className="py-8 md:py-10">
      {pending ? (
        <p role="status" className={messageClass}>جاري تحميل الصفحة...</p>
      ) : (
        <div role="alert" className={messageClass}>
          <p>صار خطأ أثناء تحميل بيانات الاشتراكات.</p>
          <Button type="button" onClick={retry} className="mt-4">جرّب مرة ثانية</Button>
        </div>
      )}
    </Container>
  )
}
