/**
 * @hook useAdmins, usePermissionCatalog
 * @feature admins
 * @purpose Admins list state (status filter + page; the Swagger has no text search) and the
 *          permission catalogue used to turn the picker's keys into permission ids.
 * @data adminsApi through useApiQuery (server-side filtering and paging).
 * @rules No UI logic. `toIds` returns null when a key is missing from the Backend catalogue,
 *        so a save never sends a partial permission set silently.
 * @uses adminsApi, useApiQuery
 * @used-by AdminsPage, AdminFormDialog, EditPermissionsDialog, ActivityLogPage
 */
import { useCallback, useState } from "react"

import { adminsApi } from "@/features/admins/api/admins.api"
import type { AdminAccountStatus, AdminsQuery } from "@/features/admins/types/admin.types"
import { useApiQuery } from "@/shared/hooks/useApiQuery"

export const ADMINS_PAGE_SIZE = 20

export function useAdmins() {
  const [page, setPage] = useState(1)
  const [status, setStatusValue] = useState<AdminAccountStatus | undefined>()

  const query: AdminsQuery = { page, limit: ADMINS_PAGE_SIZE, ...(status ? { status } : {}) }
  const key = JSON.stringify(query)
  const fetcher = useCallback((signal: AbortSignal) => adminsApi.list(JSON.parse(key) as AdminsQuery, signal), [key])
  const result = useApiQuery(`admins:${key}`, fetcher, { keepPreviousData: true })

  return {
    ...result,
    page,
    setPage,
    status,
    setStatus: (value: AdminAccountStatus | undefined) => {
      setStatusValue(value)
      setPage(1)
    },
  }
}

/** First 100 admins, for name lookups and the admin filter of the activity log. */
export function useAdminOptions() {
  const fetcher = useCallback((signal: AbortSignal) => adminsApi.list({ page: 1, limit: 100 }, signal), [])
  return useApiQuery("admins:options", fetcher)
}

export function usePermissionCatalog() {
  const fetcher = useCallback((signal: AbortSignal) => adminsApi.permissionIds(signal), [])
  const result = useApiQuery("admins:permission-catalog", fetcher)
  const toIds = useCallback(
    (keys: string[]): string[] | null => {
      const ids = keys.map((key) => result.data?.get(key))
      return ids.every((value): value is string => value !== undefined) ? ids : null
    },
    [result.data]
  )
  return { ...result, toIds }
}
