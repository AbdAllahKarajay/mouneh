import { useEffect, useRef, useState } from "react"

export const SEARCH_DELAY = 275

export function normalizeSearch(value: string) {
  return Array.from(value.trim()).slice(0, 100).join("")
}

export function useDebouncedSearch() {
  const [value, setText] = useState("")
  const [committed, setCommitted] = useState("")
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => () => clearTimeout(timer.current), [])

  function setValue(next: string) {
    setText(next)
    clearTimeout(timer.current)
    const term = normalizeSearch(next)
    if (!term) setCommitted("")
    else if (term !== committed) timer.current = setTimeout(() => setCommitted(term), SEARCH_DELAY)
  }

  function submit() {
    clearTimeout(timer.current)
    setCommitted(normalizeSearch(value))
  }

  // A null term pauses this observer while the input and its search disagree.
  return { value, setValue, submit, term: normalizeSearch(value) === committed ? committed : null }
}
