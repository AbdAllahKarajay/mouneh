/**
 * @component CheckoutStepper
 * @feature checkout
 * @purpose The five circles above the checkout: done = olive check, current = burgundy, next = sand.
 * @rules Motion: the line between two steps fills from the inline start (scaleX, 340ms); a circle changes color
 *        smoothly and its ✓ pops in when the step is done; the current circle grows a little. Still under reduced motion.
 * @used-by CheckoutFlow
 * @spec Figma «إتمام الطلب»
 */
import "@/shared/styles/motion.css"
import { Fragment } from "react"
import { Check } from "lucide-react"
import { cn } from "@/lib/utils"
import { CHECKOUT_LABELS, STEPPER_LABELS } from "../labels"

/** `current` = 6 means every step is done. */
export function CheckoutStepper({ current }: { current: number }) {
  return (
    <ol aria-label={CHECKOUT_LABELS.steps} className="mx-auto flex w-full max-w-[860px] items-start justify-between">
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
                  "grid size-9 place-items-center rounded-full text-base leading-none font-light transition-[background-color,color,transform] duration-300 motion-reduce:transition-none sm:size-11",
                  done && "bg-brand-olive text-brand-cream",
                  active && "scale-110 bg-brand-burgundy text-brand-cream",
                  !done && !active && "bg-brand-sand text-(--b-text-soft)",
                )}
              >
                {done ? <Check className="m-pop-in size-5" strokeWidth={1.75} aria-hidden="true" /> : number}
              </span>
              <span
                className={cn(
                  "text-center text-xs leading-tight sm:text-base sm:leading-none",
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
