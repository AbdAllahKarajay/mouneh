/**
 * @component CheckoutStepper
 * @feature checkout
 * @purpose The five circles above the checkout: done = olive check, current = burgundy, next = sand.
 * @layout Figma (update 2026-12-05): under the title, in a 900px block at the inline start (right in RTL), above the
 *         steps column; not centred on the page.
 * @rules Motion, in order: the line to the next step fills from the inline start (scaleX, 340ms); the step left behind
 *        pops olive and draws its ✓; then the new current circle springs (m-step-on) and sends out two rings.
 *        Classes animate when they start to apply, so each happens once per step change. Still under reduced motion.
 * @used-by CheckoutFlow
 * @spec Figma «إتمام الطلب»
 */
import "@/shared/styles/motion.css"
import { Fragment, type CSSProperties } from "react"
import { Check } from "lucide-react"
import { cn } from "@/lib/utils"
import { CHECKOUT_LABELS, STEPPER_LABELS } from "../labels"

/** `current` = 6 means every step is done. */
export function CheckoutStepper({ current }: { current: number }) {
  return (
    <ol aria-label={CHECKOUT_LABELS.steps} className="flex w-full max-w-[900px] items-start justify-between">
      {STEPPER_LABELS.map((label, index) => {
        const number = index + 1
        const done = number < current
        const active = number === current
        return (
          <Fragment key={label}>
            {index > 0 && (
              <li aria-hidden="true" className="min-w-2 flex-1 pt-5">
                <span className="relative mx-auto block h-[3px] w-full max-w-[75px] overflow-hidden bg-brand-sand">
                  <span
                    className={cn(
                      "m-origin-start absolute inset-0 bg-brand-olive transition-transform duration-[340ms] ease-[cubic-bezier(.65,0,.35,1)] motion-reduce:transition-none",
                      number <= current ? "scale-x-100" : "scale-x-0",
                    )}
                  />
                </span>
              </li>
            )}
            <li aria-current={active ? "step" : undefined} className="flex w-14 flex-col items-center gap-3 sm:w-24">
              <span
                className={cn(
                  "relative grid size-9 place-items-center rounded-full text-base leading-none font-light transition-[background-color,color,transform] duration-300 motion-reduce:transition-none sm:size-11",
                  done && "m-step-done bg-brand-olive text-brand-cream",
                  active && "m-step-on scale-110 bg-brand-burgundy text-brand-cream",
                  !done && !active && "bg-brand-sand text-(--b-text-soft)",
                )}
              >
                {done ? (
                  <Check className="m-draw size-5" style={{ "--m-path": 24 } as CSSProperties} strokeWidth={1.75} aria-hidden="true" />
                ) : (
                  number
                )}
              </span>
              <span
                className={cn(
                  "text-center text-xs leading-tight transition-colors duration-300 sm:text-base sm:leading-none",
                  active ? "font-normal text-brand-burgundy" : done ? "font-light text-brand-olive" : "font-light text-(--b-text-soft)",
                )}
              >
                {label}
              </span>
            </li>
          </Fragment>
        )
      })}
    </ol>
  )
}
