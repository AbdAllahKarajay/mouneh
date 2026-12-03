import { useId, useState } from "react"
import { CalendarDays, Database } from "lucide-react"
import { Popover } from "radix-ui"
import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { ROUTES } from "@/lib/routes"
import { cn } from "@/lib/utils"

const fieldClass = "h-[44px] w-full min-w-0 rounded-lg border border-[#dfceb2] bg-brand-paper px-3 pt-3 pb-[11px] font-[family-name:Inter,var(--font-sans)] text-[15px] leading-none font-normal text-brand-ink placeholder:text-[#9c9288] focus-visible:outline-2 focus-visible:outline-brand-olive"
const rowClass = "grid gap-2 sm:grid-cols-[minmax(23%,1fr)_minmax(0,556.5px)] sm:items-center sm:gap-4"
const actionClass = "h-[50px] rounded-lg px-6 text-lg leading-none font-bold"

const monthFormat = new Intl.DateTimeFormat("ar-SY", { month: "long" })
const months = Array.from({ length: 12 }, (_, index) => monthFormat.format(new Date(2000, index, 1)))

function cardDigits(value: string, limit: number) {
  return value
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - "٠".charCodeAt(0)))
    .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - "۰".charCodeAt(0)))
    .replace(/\D/g, "")
    .slice(0, limit)
}

function CardExpiryPicker() {
  const fieldId = useId()
  const today = new Date()
  const currentYear = today.getFullYear()
  const [open, setOpen] = useState(false)
  const [year, setYear] = useState(currentYear)
  const [expiry, setExpiry] = useState<{ month: number; year: number }>()
  const display = expiry && `${String(expiry.month + 1).padStart(2, "0")} / ${String(expiry.year).slice(-2)}`

  return (
    <div className="grid min-w-0 gap-2">
      <label htmlFor={fieldId}>تاريخ الانتهاء</label>
      <Popover.Root open={open} onOpenChange={(nextOpen) => {
        if (nextOpen) setYear(expiry?.year ?? currentYear)
        setOpen(nextOpen)
      }}>
        <Popover.Trigger
          id={fieldId}
          aria-describedby={`${fieldId}-value`}
          type="button"
          dir="ltr"
          className={cn(fieldClass, "flex cursor-pointer items-center justify-between gap-2", !display && "text-[#9c9288]")}
        >
          <span id={`${fieldId}-value`}>{display ?? "MM / YY"}</span>
          <CalendarDays aria-hidden="true" className="size-4 shrink-0 text-brand-burgundy" />
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Content
            dir="rtl"
            aria-label="اختيار تاريخ الانتهاء"
            align="end"
            sideOffset={6}
            collisionPadding={16}
            className="z-50 w-72 max-w-[calc(100vw-2rem)] rounded-lg border border-[#dfceb2] bg-brand-paper p-3 font-sans text-sm text-brand-ink shadow-lg"
          >
            <label className="mb-3 flex items-center justify-between gap-3">
              <span>السنة</span>
              <select
                value={year}
                onChange={(event) => setYear(Number(event.target.value))}
                className="rounded-md border border-[#dfceb2] bg-brand-paper px-2 py-1.5 focus-visible:outline-2 focus-visible:outline-brand-olive"
              >
                {Array.from({ length: 21 }, (_, index) => currentYear + index).map((option) => (
                  <option key={option} value={option}>{option}</option>
                ))}
              </select>
            </label>
            <div className="grid grid-cols-3 gap-1">
              {months.map((label, month) => (
                <button
                  key={label}
                  type="button"
                  aria-pressed={expiry?.year === year && expiry.month === month}
                  disabled={year === currentYear && month < today.getMonth()}
                  onClick={() => {
                    setExpiry({ month, year })
                    setOpen(false)
                  }}
                  className="min-h-9 cursor-pointer rounded-md px-1 hover:bg-brand-sand focus-visible:outline-2 focus-visible:outline-brand-olive disabled:pointer-events-none disabled:opacity-40 aria-pressed:bg-brand-burgundy aria-pressed:text-brand-paper"
                >
                  {label}
                </button>
              ))}
            </div>
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>
    </div>
  )
}

export function SubscriptionCardDetails({ planId, isPaying, paymentDisabled, resuming }: {
  planId: string
  isPaying: boolean
  paymentDisabled: boolean
  resuming: boolean
}) {
  return (
    <section aria-labelledby="subscription-card-details" className="mt-6 border-t border-[#e6d8c0] pt-8 pb-3">
      <h2 id="subscription-card-details" className="flex items-center gap-2.5 text-2xl leading-none font-bold text-brand-burgundy">
        <Database aria-hidden="true" className="size-[22px] shrink-0" />
        بيانات البطاقة
      </h2>
      <p className="mt-3 text-sm text-brand-ink">أدخل بيانات البطاقة على صفحة مزوّد الدفع بعد فتحها.</p>
      <fieldset disabled className="mt-6 grid gap-[18px] text-lg leading-none font-light">
        <label className={rowClass}>
          <span>اسم حامل البطاقة</span>
          <input dir="auto" autoComplete="off" placeholder="أدخل اسم حامل البطاقة كما يظهر على البطاقة" className={`${fieldClass} placeholder:text-right`} />
        </label>
        <label className={rowClass}>
          <span>رقم البطاقة</span>
          <input
            dir="ltr"
            inputMode="numeric"
            autoComplete="off"
            placeholder="0000 0000 0000 0000"
            onChange={(event) => {
              const input = event.currentTarget
              input.value = cardDigits(input.value, 19)
            }}
            onBlur={(event) => {
              const input = event.currentTarget
              input.value = cardDigits(input.value, 19).match(/.{1,4}/g)?.join(" ") ?? ""
            }}
            className={`${fieldClass} text-right`}
          />
        </label>
        <div className="grid grid-cols-2 gap-3 sm:gap-[22px]">
          <CardExpiryPicker />
          <label className="grid min-w-0 gap-2">
            <span>رمز الأمان</span>
            <input
              type="password"
              dir="ltr"
              inputMode="numeric"
              autoComplete="off"
              placeholder="CVV"
              onChange={(event) => {
                const input = event.currentTarget
                input.value = cardDigits(input.value, 4)
              }}
              className={fieldClass}
            />
          </label>
        </div>
      </fieldset>
      <div className="mt-[18px] flex flex-wrap gap-3.5">
        <Button type="submit" disabled={paymentDisabled} className={`${actionClass} cursor-pointer bg-brand-burgundy text-brand-paper hover:bg-brand-burgundy/90`}>
          {isPaying ? "جاري فتح جلسة الدفع…" : resuming ? "استكمال الدفع" : "بدء الدفع"}
        </Button>
        <Button asChild variant="outline" className={`${actionClass} border-brand-burgundy bg-brand-cream text-brand-burgundy hover:bg-brand-sand hover:text-brand-burgundy`}>
          <Link to={ROUTES.subscriptionCheckout(planId)}>العودة لإتمام الاشتراك</Link>
        </Button>
      </div>
    </section>
  )
}
