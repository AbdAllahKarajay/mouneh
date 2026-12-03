/**
 * @page SubscriptionPaymentPage
 * @feature subscriptions
 * @purpose Start a subscription payment and show the result confirmed by the API.
 * @spec POST /payments, GET /payments/{paymentId}, GET /subscriptions/{subscriptionId}
 */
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
import { PaymentResultDialog } from "@/features/subscriptions/components/PaymentResultDialog"
import { SubscriptionCardDetails } from "@/features/subscriptions/components/SubscriptionCardDetails"
import { SubscriptionStepper } from "@/features/subscriptions/components/SubscriptionStepper"
import { SubscriptionSummary } from "@/features/subscriptions/components/SubscriptionSummary"
import { ROUTES } from "@/lib/routes"
import { openHostedPayment, paymentErrorMessage } from "@/features/payments/api"
import { usePaymentStatus } from "@/features/payments/usePaymentStatus"
import { SubscriptionLoading } from "@/features/subscriptions/components/SubscriptionLoading"
import { queryKeys } from "@/shared/api"
import { useAuthStore } from "@/shared/auth/auth-store"

type Schemas = components["schemas"]
const expiredMessage = "انتهت مهلة الدفع لهذا الاشتراك."

export function SubscriptionPaymentPage() {
  const { planId = "" } = useParams()
  const { state }: { state: unknown } = useLocation()
  const [params] = useSearchParams()
  const stateSubscriptionId = state && typeof state === "object" && "subscriptionId" in state &&
    typeof state.subscriptionId === "string" ? state.subscriptionId : ""
  const subscriptionId = params.get("subscription_id") ?? stateSubscriptionId
  const { data: checkout, isPending, refetch } = usePendingSubscription(subscriptionId)
  const subscription = checkout?.subscription

  if (!planId) return <Navigate to={ROUTES.subscriptions} replace />
  if (!subscriptionId) return <Navigate to={ROUTES.subscriptionCheckout(planId)} replace />
  if (!subscription) return <SubscriptionLoading pending={isPending} retry={() => refetch()} />
  if (String(subscription.plan.id) !== planId) return <Navigate to={"/account/subscriptions/" + subscription.id} replace />

  return <PaymentContent key={subscription.id} subscription={subscription} transaction={checkout.transaction} />
}

function PaymentContent({ subscription, transaction }: {
  subscription: Schemas["Subscription"]
  transaction?: Schemas["PaymentTransaction"]
}) {
  const { id, plan, payment_deadline, payment_method, status } = subscription
  const pending = status === "pending_payment"
  const methods = usePaymentMethods()
  const initiatePayment = useInitiatePayment(id)
  const payment = usePaymentStatus(transaction?.id, pending && transaction?.status === "pending")
  const confirmedTransaction = transaction?.status === "pending" ? payment.data ?? transaction : transaction
  const queryClient = useQueryClient()
  const userId = useAuthStore((state) => state.user?.id)
  const mutationFilter = { mutationKey: subscriptionPaymentKey(id), exact: true }
  const isPaying = useIsMutating(mutationFilter) > 0
  const [selectedId, setSelectedId] = useState(payment_method?.id)
  const [now, setNow] = useState(Date.now)
  const [dismissedResult, setDismissedResult] = useState<string>()
  const deadline = payment_deadline ? Date.parse(payment_deadline) : Infinity
  const expired = deadline <= now
  const hasTransaction = Boolean(confirmedTransaction && confirmedTransaction.status !== "failed")
  const selectedMethod = methods.data?.find((method) => method.id === selectedId) ?? methods.data?.[0]
  const resumeMethodId = confirmedTransaction?.status === "pending" ? confirmedTransaction.payment_method_id : undefined
  const displayedMethodId = hasTransaction ? confirmedTransaction?.payment_method_id : selectedMethod?.id
  const paymentMethodId = resumeMethodId ?? (!hasTransaction && !methods.isError ? selectedMethod?.id : undefined)
  const paymentError = initiatePayment.error && paymentErrorMessage(initiatePayment.error)
  const succeeded = status === "active" || (pending && confirmedTransaction?.status === "succeeded")
  // The contract uses the same status for automatic expiry and approved cancellations.
  const timedOut = status === "cancelled" && Date.parse(subscription.updated_at) >= deadline &&
    confirmedTransaction?.status !== "succeeded" &&
    !subscription.cancellation_requests?.some((request) => request.status === "approved")
  const failed = pending && !expired && confirmedTransaction?.status === "failed"
  const result = succeeded ? "succeeded" : timedOut ? "timeout" : failed ? "failed" : undefined
  const resultKey = result && (result === "failed" ? `failed:${confirmedTransaction?.id}` : result)
  const showResult = resultKey !== undefined && resultKey !== dismissedResult

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  useEffect(() => {
    if (!pending || !Number.isFinite(deadline) || expired) return
    const timer = window.setTimeout(() => setNow(Date.now()), Math.max(0, Math.min(deadline - Date.now(), 2_147_483_647)))
    return () => window.clearTimeout(timer)
  }, [deadline, expired, now, pending])

  useEffect(() => {
    if (succeeded || timedOut) {
      void queryClient.invalidateQueries({ queryKey: queryKeys.subscriptions.all(userId) })
    }
  }, [queryClient, succeeded, timedOut, userId])

  function submitPayment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    startPayment()
  }

  function startPayment() {
    if (!pending || !paymentMethodId || queryClient.isMutating(mutationFilter)) return
    if (deadline <= Date.now()) {
      setNow(Date.now())
      return
    }
    initiatePayment.mutate(paymentMethodId, { onSuccess: openHostedPayment })
  }

  function dismissResult() {
    setDismissedResult(resultKey)
  }

  if (!pending && !showResult) return <Navigate to={"/account/subscriptions/" + id} replace />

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
                <fieldset aria-labelledby="subscription-payment-methods" disabled={!pending || expired || hasTransaction || isPaying} className="mt-4 grid gap-2">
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
                paymentDisabled={!pending || !paymentMethodId || expired || isPaying}
                resuming={Boolean(resumeMethodId)}
              />
            </section>
            {expired && !hasTransaction && <p role="alert" className="text-brand-burgundy">{expiredMessage}</p>}
            {paymentError && !expired && <p role="alert" className="text-brand-burgundy">{paymentError}</p>}
            {confirmedTransaction?.status === "pending" && <p role="status" className="text-brand-olive">معاملة الدفع قيد الانتظار.</p>}
            {confirmedTransaction?.status === "succeeded" && <p role="status" className="text-brand-olive">تم تأكيد معاملة الدفع. <Link className="underline" to={"/account/subscriptions/" + id}>عرض الاشتراك</Link></p>}
            {confirmedTransaction?.status === "failed" && !paymentError && !expired && <p role="alert" className="text-brand-burgundy">{confirmedTransaction.failure_reason || "تعذّر إتمام الدفع. جرّب مرة ثانية."}</p>}
            {transaction?.status === "pending" && payment.isError && <p role="alert">{getSubscriptionErrorMessage(payment.error)} <button type="button" className="underline" onClick={() => void payment.refetch()}>إعادة التحقق</button></p>}
          </form>

          <SubscriptionSummary subscription={subscription} />
        </div>
      </Container>
      {showResult && result === "failed" && (
        <PaymentResultDialog result={result} planId={plan.id} onClose={dismissResult} onRetry={() => {
          dismissResult()
          startPayment()
        }} />
      )}
      {showResult && (result === "succeeded" || result === "timeout") && (
        <PaymentResultDialog result={result} planId={plan.id} onClose={dismissResult} />
      )}
    </div>
  )
}
