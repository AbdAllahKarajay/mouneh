/**
 * @component PaymentCountdown
 * @feature orders
 * @purpose Live countdown to `payment_deadline` for orders awaiting payment (plan §8.10).
 * @props deadline: ISO datetime from the Backend.
 * @rules Display only: when the deadline passes the UI does NOT cancel the order; it waits
 *        for the Backend to update the status. Refreshes every 30 seconds.
 * @uses ordersLabels, formatDateTime
 * @used-by OrderDetailsContent (payment section)
 */
import { TimerIcon } from "lucide-react"
import { useEffect, useState } from "react"

import { ordersLabels } from "@/features/orders/labels"
import { cn } from "@/lib/utils"

const c = ordersLabels.countdown

function remainingParts(ms: number) {
  const totalMinutes = Math.floor(ms / 60_000)
  const days = Math.floor(totalMinutes / (60 * 24))
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60)
  const minutes = totalMinutes % 60
  return [days > 0 && c.days(days), (days > 0 || hours > 0) && c.hours(hours), c.minutes(minutes)]
    .filter(Boolean)
    .join(" و")
}

export function PaymentCountdown({ deadline }: { deadline: string }) {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 30_000)
    return () => window.clearInterval(timer)
  }, [])

  const target = new Date(deadline).getTime()
  if (Number.isNaN(target)) return null
  const left = target - now
  const expired = left <= 0
  const urgent = !expired && left < 6 * 60 * 60_000

  return (
    <span
      role="timer"
      className={cn(
        "inline-flex items-center gap-1.5 text-sm",
        expired ? "text-destructive" : urgent ? "text-warning-foreground" : "text-foreground"
      )}
    >
      <TimerIcon className="size-4" aria-hidden="true" />
      {expired ? c.expired : `${c.remaining} ${remainingParts(left)}`}
    </span>
  )
}
