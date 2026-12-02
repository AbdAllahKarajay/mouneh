import { useEffect, useState } from "react"
import type { FormEvent } from "react"
import { useIsMutating, useQueryClient } from "@tanstack/react-query"
import { CreditCard } from "lucide-react"
import { Link, Navigate, useLocation, useParams } from "react-router-dom"
import type { components } from "@/api/schema"
import { Container } from "@/components/shared/Container"
import { Breadcrumb } from "@/components/shared/product-detail/Breadcrumb"
import { Button } from "@/components/ui/button"
import { getSubscriptionErrorMessage, subscriptionPaymentKey, useInitiatePayment, usePaymentMethods, usePendingSubscription } from "@/features/subscriptions/api"
import { SubscriptionStepper } from "@/features/subscriptions/components/SubscriptionStepper"
import { SubscriptionSummary } from "@/features/subscriptions/components/SubscriptionSummary"
import { ROUTES } from "@/lib/routes"

type Schemas = components["schemas"]
const expiredMessage = "انتهت مهلة الدفع لهذا الاشتراك."
const actionClass = "h-[50px] rounded-[10px] px-4 text-base leading-none font-bold sm:px-6 sm:text-xl"

export function SubscriptionPaymentPage() {
  const { planId = "" } = useParams()
  const { state } = useLocation()
  const subscriptionId = typeof state?.subscriptionId === "string" ? state.subscriptionId : ""
  const { data: checkout } = usePendingSubscription(subscriptionId)
  const subscription = checkout?.subscription

  if (!planId) return <Navigate to={ROUTES.subscriptions} replace />
  if (!subscriptionId || !subscription || subscription.plan.id !== planId || subscription.status !== "pending_payment") {
    return <Navigate to={ROUTES.subscriptionCheckout(planId)} replace />
  }

  return <PaymentContent key={subscription.id} subscription={subscription} transaction={checkout.transaction} />
}

function PaymentContent({ subscription, transaction }: {
  subscription: Schemas["Subscription"]
  transaction?: Schemas["PaymentTransaction"]
}) {
  const { id, plan, payment_deadline, payment_method } = subscription
  const methods = usePaymentMethods()
  const initiatePayment = useInitiatePayment(id)
  const queryClient = useQueryClient()
  const mutationFilter = { mutationKey: subscriptionPaymentKey(id), exact: true }
  const isPaying = useIsMutating(mutationFilter) > 0
  const [selectedId, setSelectedId] = useState(payment_method?.id)
  const [now, setNow] = useState(Date.now)
  const deadline = payment_deadline ? Date.parse(payment_deadline) : Infinity
  const expired = deadline <= now
  const hasTransaction = Boolean(transaction && transaction.status !== "failed")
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

    initiatePayment.mutate({ payment_method_id: selectedMethod.id, subscription_id: id })
  }

  return (
    <div dir="rtl" className="min-h-full bg-brand-paper font-sans text-brand-ink">
      <Container className="max-w-[1384px] pt-6 pb-8">
        <Breadcrumb items={[
          { label: "الرئيسية", to: ROUTES.home },
          { label: "الاشتراكات", to: ROUTES.subscriptions },
          { label: "الدفع الإلكتروني" },
        ]} />
        <header className="mt-7 mb-9 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
          <div className="space-y-3">
            <h1 className="text-[40px] leading-none font-bold text-brand-burgundy">الدفع الإلكتروني</h1>
            <p className="text-lg leading-tight font-light text-[#5c473e]">أكمل الدفع الإلكتروني لتفعيل اشتراكك.</p>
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
                    <label key={method.id} className="flex min-h-[69px] cursor-pointer items-center gap-3 rounded-[10px] border border-[#dfceb2] bg-brand-paper px-[15px] py-3 has-checked:border-brand-olive has-checked:bg-[#edf0e2]">
                      <input type="radio" name="payment-method" value={method.id} checked={displayedMethodId === method.id} onChange={() => setSelectedId(method.id)} className="size-[18px] shrink-0 accent-brand-olive" />
                      <span className="grid size-[42px] shrink-0 place-items-center rounded-[9px] bg-brand-paper text-brand-olive">
                        <CreditCard aria-hidden="true" className="size-[22px]" />
                      </span>
                      <span className="text-lg leading-none font-light">{method.name}</span>
                    </label>
                  ))}
                </fieldset>
              )}
            </section>

            <div className="flex flex-col gap-3.5 sm:flex-row lg:-ms-3">
              <Button type="submit" disabled={!selectedMethod || methods.isError || expired || hasTransaction || isPaying} className={`${actionClass} cursor-pointer bg-brand-burgundy text-brand-paper hover:bg-brand-burgundy/90 sm:min-w-[280px]`}>
                {isPaying ? "جاري بدء الدفع…" : "ادفع الآن"}
              </Button>
              <Button asChild variant="outline" className={`${actionClass} border-brand-burgundy bg-brand-cream text-brand-burgundy hover:bg-brand-sand hover:text-brand-burgundy sm:min-w-[236px]`}>
                <Link to={ROUTES.subscriptionPlan(plan.id)}>العودة لتفاصيل الاشتراك</Link>
              </Button>
            </div>
            {expired && !hasTransaction && <p role="alert" className="text-brand-burgundy">{expiredMessage}</p>}
            {paymentError && !expired && <p role="alert" className="text-brand-burgundy">{paymentError}</p>}
            {transaction?.status === "pending" && <p role="status" className="text-brand-olive">تم إنشاء اشتراكك وهو بانتظار إتمام الدفع.</p>}
            {transaction?.status === "succeeded" && <p role="status" className="text-brand-olive">تم تأكيد معاملة الدفع، والاشتراك بانتظار التفعيل.</p>}
            {transaction?.status === "failed" && !paymentError && !expired && <p role="alert" className="text-brand-burgundy">تعذّر إتمام الدفع. جرّب مرة ثانية.</p>}
          </form>

          <SubscriptionSummary subscription={subscription} />
        </div>
      </Container>
    </div>
  )
}
