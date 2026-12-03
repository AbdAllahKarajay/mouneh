/**
 * @component OtpToast
 * @module shared/ui
 * @purpose The customer's code in a toast that drops from the top, with a one-tap fill, when the server sent no real message.
 * @data mode = OtpSentResponse.delivery_mode. "whatsapp" (or none) shows nothing: the screen stays as in Figma.
 * @rules - Shown only when the server itself answers "mock"; the wording never mentions a demo mode (Farah, 2026-12-03).
 *          The code must equal the server's OTP_DEMO_CODE.
 *        - It stays 60 s (or until closed, verified or worn out); sending a new code brings it back.
 * @used-by auth (register, recovery), account PhoneDialog
 * @spec Backend answer 2026-12-03 (delivery_mode: whatsapp | mock)
 */
import "@/shared/styles/b-tokens.css"
import { useEffect, useState } from "react"
import { KeyRound, X } from "lucide-react"
import { createPortal } from "react-dom"
import type { OtpDeliveryMode } from "@/shared/types/api"

export const OTP_DEMO_CODE = "123456"
const TOAST_MS = 60_000

const L = { title: "رمز التحقق الخاص بك", use: "تعبئة الرمز", close: "إغلاق" } as const

type OtpToastProps = {
  mode: OtpDeliveryMode | undefined
  /** How many codes were sent so far. */
  sends: number
  /** The code is worn out: the toast leaves until a new one is sent. */
  exhausted: boolean
  busy: boolean
  onUseCode: (code: string) => void
}

export function OtpToast({ mode, sends, exhausted, busy, onUseCode }: OtpToastProps) {
  return mode === "mock" && !exhausted ? <CodeToast key={sends} busy={busy} onUseCode={onUseCode} /> : null
}

/** Rendered in <body> so it sits above dialogs; as a React child of the dialog, pressing it does not close the dialog. */
function CodeToast({ busy, onUseCode }: { busy: boolean; onUseCode: (code: string) => void }) {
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
            <KeyRound className="size-5" strokeWidth={1.7} aria-hidden="true" />
          </span>
          <p className="min-w-0 flex-1 text-start text-lg leading-tight font-bold text-brand-burgundy">{L.title}</p>
          <button
            type="button"
            aria-label={L.close}
            onClick={() => setOpen(false)}
            className="grid size-8 shrink-0 place-items-center rounded-full text-(--b-text-subtle) outline-none hover:bg-brand-sand focus-visible:ring-2 focus-visible:ring-brand-orange"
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
