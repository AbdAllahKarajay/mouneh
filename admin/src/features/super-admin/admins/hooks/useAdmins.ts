/**
 * @hook useAdmins, useRoleOptions
 * @feature super-admin/admins
 * @purpose Admins list state (page, search, status) and the roles lookup for forms.
 * @data adminsApi through useApiQuery.
 * @rules No UI logic; filtering and paging are server-side.
 * @used-by AdminsPage, AdminFormDialog, AssignRoleDialog
 */
import { useCallback, useState } from "react"

import { adminsApi } from "@/features/super-admin/admins/api/admins.api"
import type { AdminAccountStatus, AdminsQuery } from "@/features/super-admin/admins/types/admin.types"
import { useApiQuery } from "@/shared/hooks/useApiQuery"
import { useDebouncedValue } from "@/shared/hooks/useDebouncedValue"

export const ADMINS_PAGE_SIZE = 20

export function useAdmins() {
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState("")
  const [status, setStatus] = useState<AdminAccountStatus | undefined>()
  const debouncedSearch = useDebouncedValue(search.trim())

  const query: AdminsQuery = {
    page,
    limit: ADMINS_PAGE_SIZE,
    ...(debouncedSearch ? { search: debouncedSearch } : {}),
    ...(status ? { status } : {}),
  }
  const key = JSON.stringify(query)
  const fetcher = useCallback(
    (signal: AbortSignal) => adminsApi.list(JSON.parse(key) as AdminsQuery, signal),
    [key]
  )
  const result = useApiQuery(`admins:${key}`, fetcher)

  return {
    ...result,
    page,
    setPage,
    search,
    setSearch: (value: string) => {
      setSearch(value)
      setPage(1)
    },
    status,
    setStatus: (value: AdminAccountStatus | undefined) => {
      setStatus(value)
      setPage(1)
    },
    hasFilters: Boolean(debouncedSearch || status),
  }
}

export function useRoleOptions() {
  const fetcher = useCallback((signal: AbortSignal) => adminsApi.roleOptions(signal), [])
  return useApiQuery("admins:role-options", fetcher)
}
