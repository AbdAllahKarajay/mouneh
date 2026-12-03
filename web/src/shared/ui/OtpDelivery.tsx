/**
 * @component OtpDelivery
 * @module shared/ui
 * @purpose Tells the customer how the OTP code was sent: WhatsApp, or the demo mode with its code and a one-tap fill.
 * @data mode = OtpSentResponse.delivery_mode; nothing is shown when the server does not send it.
 * @rules - The demo code is only shown when the server itself answers "mock". It must equal the server's OTP_DEMO_CODE.
 *        - Not designed in Figma: built from the site's tinted notice boxes.
 * @used-by auth (register, recovery), account PhoneDialog
 * @spec Backend answer 2026-12-03 (delivery_mode: whatsapp | mock)
 */
import "@/shared/styles/b-tokens.css"
import { FlaskConical, MessageCircle } from "lucide-react"
import { cn } from "@/lib/utils"
import type { OtpDeliveryMode } from "@/shared/types/api"

export const OTP_DEMO_CODE = "123456"

const L = {
  whatsapp: "تم إرسال رمز التحقق عبر واتساب",
  whatsappAgain: "تم إرسال رمز جديد عبر واتساب",
  whatsappHint: "افتح واتساب على الرقم",
  mock: "تحوّل الإرسال للوضع التجريبي",
  mockHint: "ما رح توصلك رسالة. استخدم هذا الرمز:",
  use: "تعبئة الرمز",
} as const

type OtpDeliveryProps = {
  mode: OtpDeliveryMode | undefined
  phone: string
  resent?: boolean
  disabled?: boolean
  onUseCode: (code: string) => void
  className?: string
}

export function OtpDelivery({ mode, phone, resent, disabled, onUseCode, className }: OtpDeliveryProps) {
  if (mode !== "whatsapp" && mode !== "mock") return null
  const demo = mode === "mock"
  const Icon = demo ? FlaskConical : MessageCircle

  return (
    <div
      role="status"
      className={cn(
        "rounded-[14px] border px-4 py-3 text-start motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-top-1",
        demo ? "border-brand-orange/40 bg-(--b-notice)/60 text-(--b-notice-text)" : "border-brand-olive/25 bg-brand-olive/18 text-brand-olive",
        className,
      )}
    >
      <div className="flex items-center gap-3">
        <span className={cn("grid size-10 shrink-0 place-items-center rounded-full", demo ? "bg-brand-orange/25" : "bg-brand-olive/20")}>
          <Icon className="size-5" strokeWidth={1.7} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="text-base leading-tight font-bold">{demo ? L.mock : resent ? L.whatsappAgain : L.whatsapp}</p>
          <p className="mt-1 text-sm leading-snug font-light">
            {demo ? (
              L.mockHint
            ) : (
              <>
                {L.whatsappHint}{" "}
                <bdi dir="ltr" className="whitespace-nowrap">
                  {phone}
                </bdi>
              </>
            )}
          </p>
        </div>
      </div>
      {demo && (
        <div className="mt-3 flex items-center justify-between gap-3 rounded-[10px] border border-dashed border-brand-orange/60 bg-(--b-surface) py-2 ps-4 pe-2">
          <bdi dir="ltr" className="text-[22px] leading-none font-bold tracking-[0.22em] text-brand-burgundy select-all">
            {OTP_DEMO_CODE}
          </bdi>
          <button
            type="button"
            disabled={disabled}
            onClick={() => onUseCode(OTP_DEMO_CODE)}
            className="h-9 shrink-0 rounded-[8px] bg-brand-burgundy px-4 text-sm leading-none font-light text-(--b-on-primary) outline-none transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-brand-orange disabled:opacity-50"
          >
            {L.use}
          </button>
        </div>
      )}
    </div>
  )
}
