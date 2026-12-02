import { useEffect, useState } from "react"
import { CalendarDays, CirclePlus, CreditCard, LockKeyhole, MapPin, Package, Truck } from "lucide-react"
import { Link } from "react-router-dom"
import { Container } from "@/components/shared/Container"
import { Breadcrumb } from "@/components/shared/product-detail/Breadcrumb"
import { formatPrice } from "@/components/shared/product-detail/detail"
import { Button } from "@/components/ui/button"
import type { SubscriptionDetailPlan } from "./data"

const steps = ["بيانات الاشتراك", "الدفع", "تأكيد الاشتراك"]
const exampleAddresses = [
  "دمشق، المزة، شارع الفيلات، بناء رقم 12",
  "دمشق، البرامكة، مقابل وزارة المالية",
]
const deliveryCount = 4
const deliveryFee = 5000
const cardClass = "min-w-0 rounded-2xl border border-[#dfceb2] bg-brand-cream px-[22px] py-5"
const headingClass = "flex items-center gap-2.5 text-2xl leading-none font-bold text-brand-burgundy"
const hintClass = "text-base leading-none font-light text-[#766357]"
const fieldClass = "min-h-[50px] w-full rounded-[9px] border border-[#dfceb2] bg-brand-paper px-3 py-2.5 text-base focus-visible:outline-2 focus-visible:outline-brand-olive"
const actionClass = "h-[50px] rounded-[10px] px-4 text-base leading-none font-bold sm:px-6 sm:text-xl"

function SubscriptionSummary({ plan }: { plan: SubscriptionDetailPlan }) {
  const shipping = deliveryCount * deliveryFee
  const facts = [
    { icon: CalendarDays, label: "مدة الاشتراك", value: plan.duration },
    { icon: Package, label: "عدد التسليمات", value: `${deliveryCount} تسليمات` },
    { icon: Truck, label: "دورية التسليم", value: plan.cadence },
  ]

  return (
    <aside aria-labelledby="subscription-summary-title" className="overflow-hidden rounded-2xl border border-[#dfceb2] bg-brand-cream">
      <h2 id="subscription-summary-title" className={`${headingClass} bg-brand-sand px-[22px] py-[18px]`}>
        <Package aria-hidden="true" className="size-[22px]" />
        ملخص الاشتراك
      </h2>
      <div className="space-y-[18px] p-[22px]">
        <div className="flex items-center gap-[18px]">
          <img src="/images/weekly-sham-box.png" alt="" className="aspect-[145/121] w-[34%] rounded-[10px] object-cover" />
          <div className="min-w-0 space-y-2">
            <h3 className="text-2xl leading-none font-bold">{plan.name}</h3>
            <p className="flex items-center gap-2 text-base leading-none font-light">
              <img src="/images/weekly-sham-grandma.png" alt="" className="size-7 shrink-0 rounded-full object-cover" />
              من مطبخ تيتة أم أحمد
            </p>
            <p className="w-fit rounded-full bg-[#e5ead4] px-3 py-[5px] text-base leading-none text-brand-olive">{plan.badge}</p>
          </div>
        </div>
        <dl className="space-y-2 border-y border-[#dfceb2] py-[18px] text-lg leading-none font-light">
          {facts.map(({ icon: Icon, label, value }) => (
            <div key={label} className="flex items-center justify-between gap-2">
              <dt className="flex items-center gap-2.5"><Icon aria-hidden="true" className="size-[22px] text-brand-olive" />{label}</dt>
              <dd className="text-[#5c473e]">{value}</dd>
            </div>
          ))}
        </dl>
        <dl className="space-y-2.5 text-xl leading-none">
          <div className="flex justify-between gap-2"><dt>سعر الاشتراك</dt><dd>{formatPrice(plan.price)}</dd></div>
          <div className="flex justify-between gap-2"><dt>رسوم التوصيل</dt><dd>{formatPrice(shipping)}</dd></div>
        </dl>
        <p dir="rtl" className={`${hintClass} text-end`}>{deliveryCount} تسليمات × {formatPrice(deliveryFee)} لكل تسليمة</p>
        <div className="flex min-h-[55px] items-center justify-between gap-2 rounded-[10px] bg-brand-olive/10 p-[15px] text-xl leading-tight font-bold text-brand-burgundy">
          <span>المبلغ الإجمالي</span>
          <span>{formatPrice(plan.price + shipping)}</span>
        </div>
        <p className="flex items-center justify-center gap-2 text-[13px] text-[#766357]">
          <LockKeyhole aria-hidden="true" className="size-[18px]" />
          دفع إلكتروني كامل قبل التفعيل
        </p>
      </div>
    </aside>
  )
}

export function SubscriptionCheckoutPage({ plan }: { plan: SubscriptionDetailPlan }) {
  const [addresses, setAddresses] = useState(exampleAddresses)
  const [selectedAddress, setSelectedAddress] = useState(0)
  const [newAddress, setNewAddress] = useState<string | null>(null)
  const [paymentMessage, setPaymentMessage] = useState("")
  const today = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Damascus" }).format(new Date())

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  function addAddress() {
    const address = newAddress?.trim()
    if (!address) return

    setAddresses([...addresses, address])
    setSelectedAddress(addresses.length)
    setNewAddress(null)
    setPaymentMessage("")
  }

  return (
    <div dir="rtl" className="min-h-full bg-brand-paper font-sans text-brand-ink">
      <Container className="max-w-[1384px] pt-6 pb-2">
        <Breadcrumb items={[
          { label: "الرئيسية", to: "/" },
          { label: "الاشتراكات", to: "/subscriptions" },
          { label: "إتمام الاشتراك" },
        ]} />
        <header className="mt-7 mb-9 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
          <div className="space-y-3">
            <h1 className="text-[40px] leading-none font-bold text-brand-burgundy">إتمام الاشتراك</h1>
            <p className="text-lg leading-tight font-light text-[#5c473e]">خطوة أخيرة لتوصلك مونة جداتنا إلى باب بيتك.</p>
          </div>
          <div className="relative isolate flex min-h-[106px] w-full max-w-[625px] items-center sm:ps-7">
            <img src="/images/done-sup-img.jpg" alt="" width={540} height={138} className="absolute inset-y-0 left-0 -z-10 hidden h-full w-[300px] rounded-2xl object-fill sm:block" />
            <ol aria-label="خطوات إتمام الاشتراك" className="flex w-full max-w-[390px] items-start">
              {steps.map((step, index) => (
                <li key={step} aria-current={index === 0 ? "step" : undefined} className="relative flex flex-1 flex-col items-center gap-1.5 text-center text-[13px] text-[#796b5e] aria-[current=step]:font-bold aria-[current=step]:text-brand-burgundy">
                  {index > 0 && <span aria-hidden="true" className="absolute -start-[18%] top-[17px] h-px w-[36%] bg-[#bba78f]" />}
                  <span className={index === 0
                    ? "grid size-[34px] place-items-center rounded-full bg-brand-burgundy text-[17px] font-bold text-white"
                    : "grid size-[34px] place-items-center rounded-full border border-[#bba78f] bg-brand-paper text-[17px]"}>{index + 1}</span>
                  {step}
                </li>
              ))}
            </ol>
          </div>
        </header>

        <form className="grid items-start gap-x-7 gap-y-6 lg:mx-3 lg:grid-cols-[minmax(0,789fr)_minmax(0,478fr)]" onSubmit={(event) => {
          event.preventDefault()
          setPaymentMessage("بوابة الدفع غير متاحة حالياً. لم يُنشأ اشتراك ولم يُخصم أي مبلغ.")
        }}>
          <div className="grid min-w-0 gap-4">
            <section aria-labelledby="start-date-label" className={cardClass}>
              <label id="start-date-label" htmlFor="subscription-start" className={headingClass}>
                <CalendarDays aria-hidden="true" className="size-[22px]" />
                تاريخ بداية الاشتراك
              </label>
              <p id="start-date-hint" className={`mt-2 ${hintClass}`}>حدد التاريخ الذي تريد بدء اشتراكك منه.</p>
              <input id="subscription-start" name="startDate" type="date" dir="ltr" min={today} defaultValue={today} required aria-describedby="start-date-hint" className={`mt-4 ${fieldClass}`} />
            </section>

            <section aria-labelledby="delivery-address-label" className={cardClass}>
              <h2 id="delivery-address-label" className={headingClass}><MapPin aria-hidden="true" className="size-[22px]" />عنوان التوصيل</h2>
              <p className={`mt-2 ${hintClass}`}>اختر عنوانًا محفوظًا أو أضف عنوانًا جديدًا.</p>
              <div role="radiogroup" aria-labelledby="delivery-address-label" className="mt-4 grid gap-2">
                {addresses.map((address, index) => (
                  <label key={index} className="flex min-h-[48px] cursor-pointer items-center gap-3.5 rounded-[11px] border border-[#dfceb2] bg-brand-paper px-3.5 py-3 text-base leading-none font-light text-[#766357] has-checked:min-h-[54px] has-checked:border-brand-olive has-checked:bg-brand-olive/10">
                    <input type="radio" name="address" checked={selectedAddress === index} onChange={() => { setSelectedAddress(index); setPaymentMessage("") }} className="size-[18px] shrink-0 accent-brand-olive" />
                    {address}
                  </label>
                ))}
              </div>
              <button type="button" aria-expanded={newAddress !== null} aria-controls="subscription-new-address" onClick={() => setNewAddress(newAddress === null ? "" : null)} className="mt-3 flex min-h-[43px] w-full cursor-pointer items-center justify-center gap-2 rounded-[9px] border border-dashed border-[#b79879] p-[9px] text-lg leading-none font-light text-brand-burgundy hover:bg-brand-sand/40">
                <CirclePlus aria-hidden="true" className="size-5" />إضافة عنوان جديد
              </button>
              <div id="subscription-new-address" hidden={newAddress === null} className="mt-3 space-y-2">
                <label htmlFor="subscription-address" className={hintClass}>المدينة، الحي، الشارع ورقم البناء</label>
                <input id="subscription-address" autoComplete="street-address" value={newAddress ?? ""} onChange={(event) => setNewAddress(event.target.value)} className={fieldClass} />
                <Button type="button" onClick={addAddress} disabled={!newAddress?.trim()}>إضافة العنوان</Button>
              </div>
            </section>

            <section aria-labelledby="payment-method-label" className={cardClass}>
              <h2 id="payment-method-label" className={headingClass}><CreditCard aria-hidden="true" className="size-[22px]" />طريقة الدفع</h2>
              <p className={`mt-2 ${hintClass}`}>الدفع إلكترونيًا بشكل كامل لتفعيل اشتراكك.</p>
              <label className="mt-4 flex min-h-[69px] cursor-pointer items-center gap-3 rounded-[10px] border border-brand-olive bg-[#edf0e2] px-[15px] py-3">
                <input type="radio" name="payment" value="electronic" defaultChecked className="size-[18px] shrink-0 accent-brand-olive" aria-labelledby="electronic-payment-label" aria-describedby="electronic-payment-hint" />
                <span className="grid size-[42px] shrink-0 place-items-center rounded-[9px] bg-brand-paper text-brand-olive"><CreditCard aria-hidden="true" className="size-[22px]" /></span>
                <span className="space-y-1">
                  <span id="electronic-payment-label" className="block text-lg leading-none font-light">الدفع الإلكتروني</span>
                  <span id="electronic-payment-hint" className={`block ${hintClass}`}>سيتم الانتقال إلى بوابة الدفع لإتمام العملية.</span>
                </span>
              </label>
            </section>
          </div>

          <SubscriptionSummary plan={plan} />
          <div className="flex flex-col gap-3.5 sm:flex-row lg:-ms-3 lg:col-start-1">
            <Button type="submit" className={`${actionClass} cursor-pointer bg-brand-burgundy text-brand-paper hover:bg-brand-burgundy/90 sm:min-w-[280px]`}>تأكيد الاشتراك والمتابعة للدفع</Button>
            <Button asChild variant="outline" className={`${actionClass} border-brand-burgundy bg-brand-cream text-brand-burgundy hover:bg-brand-sand hover:text-brand-burgundy sm:min-w-[236px]`}>
              <Link to={plan.path}>العودة لتفاصيل الاشتراك</Link>
            </Button>
          </div>
          {paymentMessage && <p role="status" className="text-base text-brand-burgundy lg:col-start-1">{paymentMessage}</p>}
        </form>
      </Container>
    </div>
  )
}
