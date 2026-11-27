/**
 * @component SettingsLoader
 * @feature shared
 * @purpose Loading / error wrapper for settings pages: renders children only with Backend data.
 * @props query ({ data, error, isLoading, isRetrying, refetch }), children(data).
 * @rules No defaults or fake values are shown when the settings cannot be loaded.
 * @uses LoadingState, ErrorState
 * @used-by SystemSettingsPage, PaymentSettingsPage, CommissionPage
 */
import type { ReactNode } from "react"

import { ErrorState } from "@/shared/components/error-state/ErrorState"
import { LoadingState } from "@/shared/components/loading-state/LoadingState"
import type { ApiError } from "@/shared/lib/api/api-error"

type QueryLike<T> = {
  data: T | undefined
  error: ApiError | null
  isLoading: boolean
  isRetrying: boolean
  refetch: () => void
}

export function SettingsLoader<T>({ query, children }: { query: QueryLike<T>; children: (data: T) => ReactNode }) {
  if (query.data !== undefined) return <>{children(query.data)}</>
  if (query.error) {
    return <ErrorState description={query.error.message} onRetry={query.refetch} isRetrying={query.isRetrying} />
  }
  return <LoadingState className="min-h-64" />
}
