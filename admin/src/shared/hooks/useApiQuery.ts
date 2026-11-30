/**
 * @hook useApiQuery
 * @feature shared
 * @purpose Minimal read-query state for feature hooks (no data library approved yet):
 *          loading / error / data, cancellation of stale requests, and refetch.
 * @data Calls the feature's fetcher (feature API service). Fetches nothing by itself.
 * @rules - `key` identifies the request (e.g. serialized query); a new key cancels the old request.
 *        - `null` key disables the query.
 *        - The fetcher must be stable (useCallback) and receive the AbortSignal.
 *        - Errors are normalized ApiError; nothing is faked on failure.
 * @used-by useOrders, useOrderDetails, other feature read hooks
 */
import { useCallback, useEffect, useState } from "react"

import { toApiError, type ApiError } from "@/shared/lib/api/api-error"

type QueryState<T> = {
  key: string | null
  data?: T
  error?: ApiError
}

export function useApiQuery<T>(
  key: string | null,
  fetcher: (signal: AbortSignal) => Promise<T>,
  options: {
    /** Keep showing the last successful data while a newer request (e.g. refetch) runs. */
    keepPreviousData?: boolean
  } = {}
) {
  const [attempt, setAttempt] = useState(0)
  const requestKey = key === null ? null : `${key}#${attempt}`
  const [state, setState] = useState<QueryState<T>>({ key: null })

  useEffect(() => {
    if (requestKey === null) return
    const controller = new AbortController()
    fetcher(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setState({ key: requestKey, data })
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) setState({ key: requestKey, error: toApiError(error) })
      })
    return () => controller.abort()
  }, [requestKey, fetcher])

  const refetch = useCallback(() => setAttempt((count) => count + 1), [])

  const isSettled = requestKey !== null && state.key === requestKey
  return {
    data: isSettled || options.keepPreviousData ? state.data : undefined,
    error: isSettled ? (state.error ?? null) : null,
    isLoading: requestKey !== null && !isSettled,
    /** True while a retry of a previously failed request is running. */
    isRetrying: requestKey !== null && !isSettled && attempt > 0,
    refetch,
  }
}
