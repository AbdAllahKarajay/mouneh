import { useEffect, useState } from "react"
import type { FormEvent } from "react"
import { useIsMutating, useQueryClient } from "@tanstack/react-query"
import { CreditCard } from "lucide-react"
import { Link, Navigate, useLocation, useParams, useSearchParams } from "react-router-dom"
import type { components } from "@/shared/types/api/schema"
import { Container } from "@/components/shared/Container"
import { Breadcrumb } from "@/components/shared/product-detail/Breadcrumb"
import { Button } from "@/components/ui/button"
import { getSubscriptionErrorMessage, subscriptionPaymentKey, useInitiatePayment, usePaymentMethods, usePendingSubscription } from "@/features/subscriptions/api"
import { SubscriptionCardDetails } from "@/features/subscriptions/components/SubscriptionCardDetails"
import { SubscriptionStepper } from "@/features/subscriptions/components/SubscriptionStepper"
import { SubscriptionSummary } from "@/features/subscriptions/components/SubscriptionSummary"
import { ROUTES } from "@/lib/routes"
import { usePaymentStatus } from "@/features/payments/usePaymentStatus"
import { SubscriptionLoading } from "@/features/subscriptions/components/SubscriptionLoading"

type Schemas = components["schemas"]
const expiredMessage = "انتهت مهلة الدفع لهذا الاشتراك."

export function SubscriptionPaymentPage() {
  const { planId = "" } = useParams()
  const { state } = useLocation()
  const [params] = useSearchParams()
  const subscriptionId = params.get("subscription_id") ?? (typeof state?.subscriptionId === "string" ? state.subscriptionId : "")
  const { data: checkout, isPending, refetch } = usePendingSubscription(subscriptionId)
  const subscription = checkout?.subscription

  if (!planId) return <Navigate to={ROUTES.subscriptions} replace />
  if (!subscriptionId) return <Navigate to={ROUTES.subscriptionCheckout(planId)} replace />
  if (!subscription) return <SubscriptionLoading pending={isPending} retry={() => refetch()} />
  if (String(subscription.plan.id) !== planId || subscription.status !== "pending_payment") return <Navigate to={"/account/subscriptions/" + subscription.id} replace />

  return <PaymentContent key={subscription.id} subscription={subscription} transaction={checkout.transaction} />
}

function PaymentContent({ subscription, transaction }: {
  subscription: Schemas["Subscription"]
  transaction?: Schemas["PaymentTransaction"]
}) {
  const { id, plan, payment_deadline, payment_method } = subscription
  const methods = usePaymentMethods()
  const initiatePayment = useInitiatePayment(id)
  const payment = usePaymentStatus(transaction?.id, transaction?.status === "pending")
  const confirmedTransaction = payment.data ?? transaction
  const queryClient = useQueryClient()
  const mutationFilter = { mutationKey: subscriptionPaymentKey(id), exact: true }
  const isPaying = useIsMutating(mutationFilter) > 0
  const [selectedId, setSelectedId] = useState(payment_method?.id)
  const [now, setNow] = useState(Date.now)
  const deadline = payment_deadline ? Date.parse(payment_deadline) : Infinity
  const expired = deadline <= now
  const hasTransaction = Boolean(confirmedTransaction && confirmedTransaction.status !== "failed")
  const selectedMethod = methods.data?.find((method) => method.id === selectedId) ?? methods.data?.[0]
  const displayedMethodId = hasTransaction ? transaction?.payment_method_id : selectedMethod?.id
  const paymentError = initiatePayment.error && getSubscriptionErrorMessage(initiatePayment.error)

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  useEffect(() => {
    if (!Number.isFinite(deadline) || expired) return
    const timer = window.setTimeout(() => setNow(Date.now()), Math.max(0, Math.min(deadline - Date.now(), 2_147_483_647)))
    return () => window.clearTimeout(timer)
  }, [deadline, expired, now])

  function submitPayment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (hasTransaction || methods.isError || queryClient.isMutating(mutationFilter)) return
    if (deadline <= Date.now()) {
      setNow(Date.now())
      return
    }
    if (!selectedMethod || selectedMethod.type !== "electronic" || !selectedMethod.is_active) return

    initiatePayment.mutate(selectedMethod.id)
  }

  return (
    <div dir="rtl" className="min-h-full font-sans text-brand-ink">
      <Container className="max-w-[1384px] pt-3 pb-8">
        <Breadcrumb className="gap-1 text-sm leading-5 text-[#5c473e] lg:ps-2.5" items={[
          { label: "الرئيسية", to: ROUTES.home },
          { label: "الاشتراكات", to: ROUTES.subscriptions },
          { label: "الدفع الإلكتروني" },
        ]} />
        <header className="mt-5 mb-9 flex flex-col gap-4 lg:-me-3 lg:flex-row lg:items-center lg:justify-between lg:gap-6 lg:ps-2.5">
          <div className="shrink-0 space-y-2 lg:pt-3">
            <h1 className="text-[32px] leading-none font-bold text-brand-burgundy sm:text-[40px]">الدفع الإلكتروني</h1>
            <p className="text-base leading-tight text-[#5c473e]">أنت الآن على وشك إتمام عملية الدفع للاشتراك الذي اخترته</p>
          </div>
          <SubscriptionStepper currentStep={2} />
        </header>

        <div className="grid items-start gap-x-7 gap-y-6 lg:mx-3 lg:grid-cols-[minmax(0,789fr)_minmax(0,478fr)]">
          <form onSubmit={submitPayment} className="grid min-w-0 gap-6">
            <section aria-labelledby="subscription-payment-methods" className="rounded-2xl border border-[#dfceb2] bg-brand-cream px-[22px] py-5">
              <h2 id="subscription-payment-methods" className="flex items-center gap-2.5 text-2xl leading-none font-bold text-brand-burgundy">
                <CreditCard aria-hidden="true" className="size-[22px]" />
                طريقة الدفع
              </h2>
              {methods.isPending && <p role="status" className="mt-4 text-[#766357]">جاري تحميل طرق الدفع…</p>}
              {methods.isError && (
                <div className="mt-4 grid justify-items-start gap-3">
                  <p role="alert" className="text-brand-burgundy">{getSubscriptionErrorMessage(methods.error)}</p>
                  <Button type="button" variant="outline" onClick={() => void methods.refetch()} disabled={methods.isFetching}>إعادة تحميل طرق الدفع</Button>
                </div>
              )}
              {methods.isSuccess && methods.data.length === 0 && <p role="status" className="mt-4 text-brand-burgundy">لا توجد طريقة دفع إلكترونية متاحة حالياً.</p>}
              {methods.isSuccess && methods.data.length > 0 && (
                <fieldset aria-labelledby="subscription-payment-methods" disabled={expired || hasTransaction || isPaying} className="mt-4 grid gap-2">
                  {methods.data.map((method) => (
                    <label key={method.id} className="flex min-h-[69px] cursor-pointer items-center gap-3 rounded-lg border border-[#dfceb2] bg-brand-paper px-[15px] py-3 has-checked:border-brand-olive has-checked:bg-[#edf0e2]">
                      <input type="radio" name="payment-method" value={method.id} checked={displayedMethodId === method.id} onChange={() => setSelectedId(method.id)} className="size-[18px] shrink-0 accent-brand-olive" />
                      <span className="grid size-[42px] shrink-0 place-items-center rounded-lg bg-brand-paper text-brand-olive">
                        <CreditCard aria-hidden="true" className="size-[22px]" />
                      </span>
                      <span className="text-lg leading-none font-light">{method.name}</span>
                    </label>
                  ))}
                </fieldset>
              )}
              <SubscriptionCardDetails
                planId={plan.id}
                isPaying={isPaying}
                paymentDisabled={!selectedMethod || methods.isError || expired || hasTransaction || isPaying}
              />
            </section>
            {expired && !hasTransaction && <p role="alert" className="text-brand-burgundy">{expiredMessage}</p>}
            {paymentError && !expired && <p role="alert" className="text-brand-burgundy">{paymentError}</p>}
            {confirmedTransaction?.status === "pending" && <p role="status" className="text-brand-olive">معاملة الدفع قيد الانتظار.</p>}
            {confirmedTransaction?.status === "succeeded" && <p role="status" className="text-brand-olive">تم تأكيد معاملة الدفع. <Link className="underline" to={"/account/subscriptions/" + id}>عرض الاشتراك</Link></p>}
            {confirmedTransaction?.status === "failed" && !paymentError && !expired && <p role="alert" className="text-brand-burgundy">{confirmedTransaction.failure_reason || "تعذّر إتمام الدفع. جرّب مرة ثانية."}</p>}
            {payment.isError && <p role="alert">{getSubscriptionErrorMessage(payment.error)} <button type="button" className="underline" onClick={() => void payment.refetch()}>إعادة التحقق</button></p>}
          </form>

          <SubscriptionSummary subscription={subscription} />
        </div>
      </Container>
    </div>
  )
}
