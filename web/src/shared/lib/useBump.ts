/**
 * @hook useBump
 * @module shared/lib
 * @purpose Counts real changes of a value after the first render, so a motion class can replay on each change
 *          (`key={bump}` + class only when bump > 0) and never on mount, on a re-render or a refetch with the same value.
 * @rules `when` decides which changes count (e.g. only increases for the bell). Compared with Object.is.
 * @used-by HeaderActions badges, CheckoutSummary total, cart totals, status badges
 */
import { useState } from "react"

export function useBump<T>(value: T, when: (next: T, previous: T) => boolean = () => true): number {
  const [state, setState] = useState({ value, bump: 0 })
  if (!Object.is(state.value, value)) {
    // Adjusting state while rendering (React's documented pattern): no effect, no extra paint.
    setState({ value, bump: when(value, state.value) ? state.bump + 1 : state.bump })
  }
  return state.bump
}
