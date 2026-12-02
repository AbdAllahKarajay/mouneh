import { CHECKOUT_STEPS } from "@/features/subscriptions/data"
import { ASSETS } from "@/lib/assets"
import { cn } from "@/lib/utils"

export function SubscriptionStepper({ currentStep }: { currentStep: 1 | 2 }) {
  return (
    <div className="relative isolate flex min-h-[106px] w-full max-w-[625px] items-center sm:ps-7">
      <img src={ASSETS.subscriptionSteps} alt="" width={540} height={138} className="absolute inset-y-0 left-0 -z-10 hidden h-full w-[300px] rounded-2xl object-fill sm:block" />
      <ol aria-label="خطوات إتمام الاشتراك" className="flex w-full max-w-[390px] items-start">
        {CHECKOUT_STEPS.map((label, index) => {
          const number = index + 1
          const current = number === currentStep
          const completed = number < currentStep
          return (
            <li
              key={label}
              aria-current={current ? "step" : undefined}
              className={cn(
                "relative flex flex-1 flex-col items-center gap-1.5 text-center text-[13px] text-[#796b5e] aria-[current=step]:font-bold aria-[current=step]:text-brand-burgundy",
                completed && "font-bold text-brand-olive",
              )}
            >
              {index > 0 && <span aria-hidden="true" className="absolute -start-[18%] top-[17px] h-px w-[36%] bg-[#bba78f]" />}
              <span className={cn(
                "grid size-[34px] place-items-center rounded-full text-[17px]",
                current && "bg-brand-burgundy font-bold text-white",
                completed && "bg-brand-olive font-bold text-white",
                !current && !completed && "border border-[#bba78f] bg-brand-paper",
              )}>{number}</span>
              {currentStep === 2 && number === 3 ? "تفعيل الاشتراك" : label}
              {completed && <span className="sr-only">مكتملة</span>}
            </li>
          )
        })}
      </ol>
    </div>
  )
}
