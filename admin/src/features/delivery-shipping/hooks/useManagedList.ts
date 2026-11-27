/**
 * @hook useManagedList
 * @feature delivery-shipping
 * @purpose Paged list state for one settings list (zones, countries or companies).
 * @data Calls the entity adapter's `list` through useApiQuery.
 * @rules No UI logic; pagination is server-side.
 * @uses useApiQuery
 * @used-by ManagedListSection
 */
import { useCallback, useState } from "react"

import type { ManagedEntity, ManagedEntityApi } from "@/features/delivery-shipping/types/managed-entity.types"
import { useApiQuery } from "@/shared/hooks/useApiQuery"

export const MANAGED_LIST_PAGE_SIZE = 10

export function useManagedList<T extends ManagedEntity>(queryKey: string, api: ManagedEntityApi<T>) {
  const [page, setPage] = useState(1)
  const fetcher = useCallback(
    (signal: AbortSignal) => api.list({ page, limit: MANAGED_LIST_PAGE_SIZE }, signal),
    [api, page]
  )
  const query = useApiQuery(`${queryKey}:${page}`, fetcher)
  return { ...query, page, setPage }
}
