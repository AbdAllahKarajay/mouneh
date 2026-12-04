/**
 * @hook useBump
 * @module shared/lib
 * @purpose Counts real changes of a value after the first render, so a motion class can replay on each change
 *          (`key={bump}` + class only when bump > 0) and never on mount, on a re-render or a refetch with the same value.
 * @rules `when` decides which changes count (e.g. only increases for the bell). Compared with Object.is.
 *        useTick: the same for a number, with the class that rolls it in from below (up) or above (down).
 * @used-by HeaderActions badges, CheckoutSummary total, cart quantities and totals, status badges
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

/** A number that rolls to its new value: `key` remounts it, `className` is empty until the first real change. */
export function useTick(value: number): { key: number; className: string } {
  const [state, setState] = useState({ value, key: 0, up: true })
  if (state.value !== value) setState({ value, key: state.key + 1, up: value > state.value })
  return { key: state.key, className: state.key === 0 ? "" : state.up ? "m-tick-up" : "m-tick-down" }
}
