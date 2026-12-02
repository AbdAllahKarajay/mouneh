/**
 * @hook useCountdown
 * @module shared/lib
 * @purpose Seconds countdown for "resend code" (Figma shows 00:45).
 * @returns remaining (seconds), start(seconds), label ("mm:ss")
 * @used-by useForgotPasswordFlow, account PhoneDialog
 * @spec docs/figma-auth-report.md ف13 (45 s; 429 Retry-After overrides)
 */
import { useCallback, useEffect, useState } from "react"

export function useCountdown() {
  const [endsAt, setEndsAt] = useState<number | null>(null)
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    if (endsAt === null) return
    const id = window.setInterval(() => {
      const t = Date.now()
      setNow(t)
      if (t >= endsAt) window.clearInterval(id)
    }, 250)
    return () => window.clearInterval(id)
  }, [endsAt])

  const start = useCallback((seconds: number) => {
    const t = Date.now()
    setNow(t)
    setEndsAt(t + seconds * 1000)
  }, [])

  const remaining = endsAt === null ? 0 : Math.max(0, Math.ceil((endsAt - now) / 1000))
  const label = `${String(Math.floor(remaining / 60)).padStart(2, "0")}:${String(remaining % 60).padStart(2, "0")}`

  return { remaining, start, label }
}
