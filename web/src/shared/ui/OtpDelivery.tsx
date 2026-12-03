/**
 * @component OtpDelivery
 * @module shared/ui
 * @purpose Tells the customer how the OTP code was sent: a WhatsApp box in the form, or for the demo mode a toast that drops
 *          from the top with the code and a one-tap fill.
 * @data mode = OtpSentResponse.delivery_mode; nothing is shown when the server does not send it.
 * @rules - The demo code is only shown when the server itself answers "mock". It must equal the server's OTP_DEMO_CODE.
 *        - The toast stays 60 s (or until closed, verified or worn out); sending a new code brings it back.
 *        - Not designed in Figma: built from the site's tinted boxes and notices.
 * @used-by auth (register, recovery), account PhoneDialog
 * @spec Backend answer 2026-12-03 (delivery_mode: whatsapp | mock)
 */
import "@/shared/styles/b-tokens.css"
import { useEffect, useState } from "react"
import { FlaskConical, MessageCircle, X } from "lucide-react"
import { createPortal } from "react-dom"
import { cn } from "@/lib/utils"
import type { OtpDeliveryMode } from "@/shared/types/api"

export const OTP_DEMO_CODE = "123456"
const TOAST_MS = 60_000

const L = {
  whatsapp: "تم إرسال رمز التحقق عبر واتساب",
  whatsappAgain: "تم إرسال رمز جديد عبر واتساب",
  whatsappHint: "افتح واتساب على الرقم",
  mock: "تحوّل الإرسال للوضع التجريبي",
  mockHint: "استخدم هذا الرمز للمتابعة",
  use: "تعبئة الرمز",
  close: "إغلاق",
} as const

type OtpDeliveryProps = {
  mode: OtpDeliveryMode | undefined
  phone: string
  /** How many codes were sent so far. */
  sends: number
  /** The code is worn out: the demo toast leaves until a new one is sent. */
  exhausted: boolean
  busy: boolean
  onUseCode: (code: string) => void
  className?: string
}

export function OtpDelivery({ mode, phone, sends, exhausted, busy, onUseCode, className }: OtpDeliveryProps) {
  if (mode === "mock") return exhausted ? null : <DemoToast key={sends} busy={busy} onUseCode={onUseCode} />
  if (mode !== "whatsapp") return null

  return (
    <div
      role="status"
      className={cn(
        "flex items-center gap-3 rounded-[14px] border border-brand-olive/25 bg-brand-olive/18 px-4 py-3 text-start text-brand-olive motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-top-1",
        className,
      )}
    >
      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-olive/20">
        <MessageCircle className="size-5" strokeWidth={1.7} aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="text-base leading-tight font-bold">{sends > 1 ? L.whatsappAgain : L.whatsapp}</p>
        <p className="mt-1 text-sm leading-snug font-light">
          {L.whatsappHint}{" "}
          <bdi dir="ltr" className="whitespace-nowrap">
            {phone}
          </bdi>
        </p>
      </div>
    </div>
  )
}

/** Rendered in <body> so it sits above dialogs; as a React child of the dialog, pressing it does not close the dialog. */
function DemoToast({ busy, onUseCode }: { busy: boolean; onUseCode: (code: string) => void }) {
  const [open, setOpen] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => setOpen(false), TOAST_MS)
    return () => clearTimeout(timer)
  }, [])

  if (!open) return null
  return createPortal(
    <div className="pointer-events-none fixed inset-x-0 top-4 z-[60] flex justify-center px-4 sm:top-6">
      <div
        role="status"
        className="pointer-events-auto w-full max-w-[420px] rounded-[18px] border border-brand-orange/50 bg-brand-cream p-3.5 shadow-[0_12px_36px_rgb(43_26_20/0.22)] motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-top-16 motion-safe:duration-500"
      >
        <div className="flex items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-(--b-notice) text-(--b-notice-text)">
            <FlaskConical className="size-5" strokeWidth={1.7} aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1 text-start">
            <p className="text-base leading-tight font-bold text-brand-burgundy">{L.mock}</p>
            <p className="mt-1 text-sm leading-snug font-light text-(--b-text-soft)">{L.mockHint}</p>
          </div>
          <button
            type="button"
            aria-label={L.close}
            onClick={() => setOpen(false)}
            className="grid size-8 shrink-0 place-items-center self-start rounded-full text-(--b-text-subtle) outline-none hover:bg-brand-sand focus-visible:ring-2 focus-visible:ring-brand-orange"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>
        <div className="mt-3 flex items-center justify-between gap-3">
          <div dir="ltr" role="img" aria-label={OTP_DEMO_CODE} className="flex gap-1.5">
            {[...OTP_DEMO_CODE].map((digit) => (
              <span
                key={digit}
                aria-hidden="true"
                className="grid h-10 w-8 place-items-center rounded-[8px] bg-(--b-notice) text-xl leading-none font-bold text-brand-burgundy sm:w-9"
              >
                {digit}
              </span>
            ))}
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={() => onUseCode(OTP_DEMO_CODE)}
            className="h-10 shrink-0 rounded-[10px] bg-brand-burgundy px-3 text-sm leading-none font-light text-(--b-on-primary) outline-none transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-brand-orange disabled:opacity-50 sm:px-4"
          >
            {L.use}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}
