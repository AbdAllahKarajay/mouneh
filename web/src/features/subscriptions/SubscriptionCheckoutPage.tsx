import { useEffect, useRef, useState } from "react"
import type { FormEvent } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"
import type { components } from "@/api/schema"
import { CalendarDays, CreditCard, MapPin } from "lucide-react"
import { Link, Navigate, useNavigate, useParams } from "react-router-dom"
import { Container } from "@/components/shared/Container"
import { Breadcrumb } from "@/components/shared/product-detail/Breadcrumb"
import { SubscriptionSummary } from "@/features/subscriptions/components/SubscriptionSummary"
import { Button } from "@/components/ui/button"
import { ROUTES } from "@/lib/routes"
import { isNotFound } from "@/features/grandma-detail/api"
import { getSubscriptionErrorMessage, useCreateSubscription, usePaymentMethods, useSubscriptionPlan } from "@/features/subscriptions/api"
import { SubscriptionLoading } from "@/features/subscriptions/components/SubscriptionLoading"
import { SubscriptionStepper } from "@/features/subscriptions/components/SubscriptionStepper"
import { EXAMPLE_ADDRESSES, todayInDamascus } from "@/features/subscriptions/data"
import type { SubscriptionPlanView } from "@/features/subscriptions/types"

const cardClass = "min-w-0 rounded-2xl border border-[#dfceb2] bg-brand-cream px-[22px] py-5"
const headingClass = "flex items-center gap-2.5 text-2xl leading-none font-bold text-brand-burgundy"
const hintClass = "text-base leading-none font-light text-[#766357]"
const fieldClass = "min-h-[50px] w-full rounded-[9px] border border-[#dfceb2] bg-brand-paper px-3 py-2.5 text-base focus-visible:outline-2 focus-visible:outline-brand-olive"
const actionClass = "h-[50px] rounded-[10px] px-4 text-base leading-none font-bold sm:px-6 sm:text-xl"

export function SubscriptionCheckoutPage() {
  const { planId = "" } = useParams()
  const { data: plan, error, isPending, refetch } = useSubscriptionPlan(planId)

  const methods = usePaymentMethods()

  if (!planId || isNotFound(error)) return <Navigate to={ROUTES.subscriptions} replace />
  if (!plan) return <SubscriptionLoading pending={isPending} retry={() => refetch()} />

  if (!methods.data) return <SubscriptionLoading pending={methods.isPending} retry={() => methods.refetch()} />

  return <SubscriptionCheckoutPageContent key={plan.id} plan={plan} paymentMethods={methods.data} />
}

const checkoutSchema = z.object({
  startDate: z.iso.date({ error: "اختر تاريخ بداية الاشتراك." })
    .refine((date) => date >= todayInDamascus(), "لا يمكن أن يكون تاريخ البداية في الماضي."),
  addressId: z.string().refine((id) => EXAMPLE_ADDRESSES.some((address) => address.id === id), "اختر عنوان توصيل صالحاً."),
  paymentMethodId: z.string().min(1, "اختر طريقة الدفع."),
})

type PaymentMethod = components["schemas"]["PaymentMethod"]

function SubscriptionCheckoutPageContent({ plan, paymentMethods }: {
  plan: SubscriptionPlanView
  paymentMethods: PaymentMethod[]
}) {
  const navigate = useNavigate()
  const submittingRef = useRef(false)
  const [transitionError, setTransitionError] = useState("")
  const createSubscription = useCreateSubscription()
  const today = todayInDamascus()
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm<z.infer<typeof checkoutSchema>>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      startDate: today,
      addressId: EXAMPLE_ADDRESSES[0].id,
      paymentMethodId: paymentMethods[0]?.id ?? "",
    },
  })
  const submitting = isSubmitting || createSubscription.isPending
  const error = transitionError || (createSubscription.error && getSubscriptionErrorMessage(createSubscription.error))

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submittingRef.current) return
    submittingRef.current = true
    let navigating = false
    try {
      await handleSubmit(async ({ startDate, addressId, paymentMethodId }) => {
        setTransitionError("")
        if (!paymentMethods.some((method) => method.id === paymentMethodId && method.type === "electronic" && method.is_active)) {
          setError("paymentMethodId", { message: "اختر طريقة دفع إلكترونية متاحة." })
          return
        }

        const subscription = await createSubscription.mutateAsync({
          plan_id: plan.id,
          start_date: startDate,
          address_id: addressId,
          payment_method_id: paymentMethodId,
        })
        if (!subscription.id || subscription.plan.id !== plan.id || subscription.status !== "pending_payment") {
          setTransitionError("الاشتراك غير متاح للدفع حالياً.")
          return
        }

        void navigate(ROUTES.subscriptionPayment(plan.id), {
          replace: true,
          state: { subscriptionId: subscription.id },
        })
        navigating = true
      })(event)
    } finally {
      if (!navigating) submittingRef.current = false
    }
  }

  return (
    <div dir="rtl" className="min-h-full bg-brand-paper font-sans text-brand-ink">
      <Container className="max-w-[1384px] pt-6 pb-2">
        <Breadcrumb items={[
          { label: "الرئيسية", to: ROUTES.home },
          { label: "الاشتراكات", to: ROUTES.subscriptions },
          { label: "إتمام الاشتراك" },
        ]} />
        <header className="mt-7 mb-9 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
          <div className="space-y-3">
            <h1 className="text-[40px] leading-none font-bold text-brand-burgundy">إتمام الاشتراك</h1>
            <p className="text-lg leading-tight font-light text-[#5c473e]">خطوة أخيرة لتوصلك مونة جداتنا إلى باب بيتك.</p>
          </div>
          <SubscriptionStepper currentStep={1} />
        </header>

        <form className="grid items-start gap-x-7 gap-y-6 lg:mx-3 lg:grid-cols-[minmax(0,789fr)_minmax(0,478fr)]" noValidate onSubmit={(event) => {
          void submit(event).catch(() => {
            // The mutation exposes the error for the form to display.
          })
        }}>
          <fieldset disabled={submitting} className="grid min-w-0 gap-4">
            <section aria-labelledby="start-date-label" className={cardClass}>
              <label id="start-date-label" htmlFor="subscription-start" className={headingClass}>
                <CalendarDays aria-hidden="true" className="size-[22px]" />
                تاريخ بداية الاشتراك
              </label>
              <p id="start-date-hint" className={`mt-2 ${hintClass}`}>حدد التاريخ الذي تريد بدء اشتراكك منه.</p>
              <input id="subscription-start" {...register("startDate")} type="date" dir="ltr" min={today} required aria-invalid={Boolean(errors.startDate)} aria-describedby="start-date-hint" className={`mt-4 ${fieldClass}`} />
              {errors.startDate && <p role="alert" className="mt-2 text-brand-burgundy">{errors.startDate.message}</p>}
            </section>

            <section aria-labelledby="delivery-address-label" className={cardClass}>
              <h2 id="delivery-address-label" className={headingClass}><MapPin aria-hidden="true" className="size-[22px]" />عنوان التوصيل</h2>
              <p className={`mt-2 ${hintClass}`}>اختر عنوانًا محفوظًا.</p>
              <div role="radiogroup" aria-labelledby="delivery-address-label" className="mt-4 grid gap-2">
                {EXAMPLE_ADDRESSES.map((address) => (
                  <label key={address.id} className="flex min-h-[48px] cursor-pointer items-center gap-3.5 rounded-[11px] border border-[#dfceb2] bg-brand-paper px-3.5 py-3 text-base leading-none font-light text-[#766357] has-checked:min-h-[54px] has-checked:border-brand-olive has-checked:bg-brand-olive/10">
                    <input type="radio" value={address.id} {...register("addressId")} className="size-[18px] shrink-0 accent-brand-olive" />
                    {address.label}
                  </label>
                ))}
              </div>
              {errors.addressId && <p role="alert" className="mt-2 text-brand-burgundy">{errors.addressId.message}</p>}
            </section>

            <section aria-labelledby="payment-method-label" className={cardClass}>
              <h2 id="payment-method-label" className={headingClass}><CreditCard aria-hidden="true" className="size-[22px]" />طريقة الدفع</h2>
              <p className={`mt-2 ${hintClass}`}>الدفع إلكترونيًا بشكل كامل لتفعيل اشتراكك.</p>
              {paymentMethods.map((method) => (
                <label key={method.id} className="mt-4 flex min-h-[69px] cursor-pointer items-center gap-3 rounded-[10px] border border-brand-olive bg-[#edf0e2] px-[15px] py-3">
                  <input type="radio" value={method.id} {...register("paymentMethodId")} className="size-[18px] shrink-0 accent-brand-olive" />
                  <span className="grid size-[42px] shrink-0 place-items-center rounded-[9px] bg-brand-paper text-brand-olive"><CreditCard aria-hidden="true" className="size-[22px]" /></span>
                  <span className="space-y-1">
                    <span className="block text-lg leading-none font-light">{method.name}</span>
                    <span className={"block " + hintClass}>يُنشأ الاشتراك بانتظار إتمام الدفع.</span>
                  </span>
                </label>
              ))}
              {paymentMethods.length === 0 && <p role="status" className="mt-2 text-brand-burgundy">لا توجد طريقة دفع إلكترونية متاحة حالياً.</p>}
              {errors.paymentMethodId && <p role="alert" className="mt-2 text-brand-burgundy">{errors.paymentMethodId.message}</p>}
            </section>
          </fieldset>

          <SubscriptionSummary plan={plan} />
          <div className="flex flex-col gap-3.5 sm:flex-row lg:-ms-3 lg:col-start-1">
            <Button type="submit" disabled={submitting || paymentMethods.length === 0} className={`${actionClass} cursor-pointer bg-brand-burgundy text-brand-paper hover:bg-brand-burgundy/90 sm:min-w-[280px]`}>{submitting ? "جاري إنشاء الاشتراك…" : "تأكيد الاشتراك والمتابعة للدفع"}</Button>
            <Button asChild variant="outline" className={`${actionClass} border-brand-burgundy bg-brand-cream text-brand-burgundy hover:bg-brand-sand hover:text-brand-burgundy sm:min-w-[236px]`}>
              <Link to={ROUTES.subscriptionPlan(plan.id)}>العودة لتفاصيل الاشتراك</Link>
            </Button>
          </div>
          {error && <p role="alert" className="text-base text-brand-burgundy lg:col-start-1">{error}</p>}
        </form>
      </Container>
    </div>
  )
}
