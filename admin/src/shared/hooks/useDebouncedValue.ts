/**
 * @hook useDebouncedValue
 * @feature shared
 * @purpose Delays a fast-changing value (e.g. search text) before it reaches the API.
 * @used-by OrdersPage search
 */
import { useEffect, useState } from "react"

export function useDebouncedValue<T>(value: T, delayMs = 400): T {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), delayMs)
    return () => window.clearTimeout(timer)
  }, [value, delayMs])

  return debounced
}
