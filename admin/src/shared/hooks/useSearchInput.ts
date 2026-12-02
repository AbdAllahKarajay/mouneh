/**
 * @hook useSearchInput
 * @feature shared
 * @purpose Text box bound to a URL search param: typing is local, the URL (and so the request)
 *          changes once, 400 ms after the last key.
 * @rules The URL stays the source of truth: back / forward, reset and shared links update the box.
 * @used-by feature list hooks with a `q` filter
 */
import { useCallback, useEffect, useRef, useState } from "react"

const DELAY_MS = 400

export function useSearchInput(urlValue: string, commit: (value: string) => void) {
  const [text, setText] = useState(urlValue)
  const [seen, setSeen] = useState(urlValue)
  const [committed, setCommitted] = useState(urlValue)
  const timer = useRef<number | undefined>(undefined)
  const latestCommit = useRef(commit)

  // The URL changed from outside (back, reset, link): show it in the box.
  if (seen !== urlValue) {
    setSeen(urlValue)
    if (urlValue !== committed) {
      setCommitted(urlValue)
      setText(urlValue)
    }
  }

  useEffect(() => {
    latestCommit.current = commit
  }, [commit])
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const onChange = useCallback((value: string) => {
    setText(value)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      const next = value.trim()
      setCommitted(next)
      latestCommit.current(next)
    }, DELAY_MS)
  }, [])

  return { value: text, onChange }
}
