/**
 * @hook useAdmins, useAdminOptions, usePermissionCatalog, useSaveAdmin, useToggleAdmin,
 *       useReplacePermissions
 * @feature admins
 * @purpose Admins list (status, page, limit in the URL; the Swagger has no text search), name
 *          options, the permission catalogue (picker keys → ids), and the admin mutations.
 * @data adminsApi (server-side filtering and paging).
 * @rules - `toIds` returns null when a key is missing from the Backend catalogue, so a save never
 *          sends a partial permission set silently.
 *        - Saves refetch the admins lists (and the name options when a name may have changed);
 *          the permission catalogue is never refetched.
 * @uses useListParams, useListQuery, useAppMutation, queryKeys
 * @used-by AdminsPage, AdminFormDialog, EditPermissionsDialog, useActivityLog
 */
import { useCallback } from "react"

import { adminsApi } from "@/features/admins/api/admins.api"
import type { Admin, AdminAccountStatus, CreateAdminRequest, UpdateAdminRequest } from "@/features/admins/types/admin.types"
import { useApiQuery } from "@/shared/hooks/useApiQuery"
import { useAppMutation } from "@/shared/hooks/useAppMutation"
import { DEFAULT_LIMIT, useListParams, type ListSpec } from "@/shared/hooks/useListParams"
import { useListQuery } from "@/shared/hooks/useListQuery"
import { QUERY_POLICY } from "@/shared/lib/query/query-config"
import { queryKeys } from "@/shared/lib/query/query-keys"
import { parseOneOf } from "@/shared/lib/url/param-parsers"
import { sharedLabels } from "@/shared/labels"

type Filters = { status?: AdminAccountStatus }
const STATUSES: readonly AdminAccountStatus[] = ["active", "disabled"]
const SPEC: ListSpec<Filters> = { filters: { status: { param: "status", parse: parseOneOf(STATUSES) } } }
const DEFAULTS = { page: 1, limit: DEFAULT_LIMIT }

export function useAdmins() {
  const { query, updateFilters, setPage, correctPage, setLimit } = useListParams(SPEC)
  const list = useListQuery({
    params: query,
    defaults: DEFAULTS,
    key: queryKeys.admins.list,
    fetchPage: adminsApi.list,
    policy: QUERY_POLICY.list,
    correctPage,
  })
  const setStatus = (status: AdminAccountStatus | undefined) => updateFilters({ status })
  return { ...list, query, setStatus, setPage, setLimit }
}

/** First 100 admins, for name lookups and the admin filter of the activity log. */
export function useAdminOptions() {
  return useApiQuery({
    queryKey: queryKeys.admins.options(),
    queryFn: (signal) => adminsApi.list({ page: 1, limit: 100 }, signal),
    policy: QUERY_POLICY.adminOptions,
  })
}

export function usePermissionCatalog() {
  const result = useApiQuery({
    queryKey: queryKeys.permissions(),
    queryFn: adminsApi.permissionIds,
    policy: QUERY_POLICY.permissions,
  })
  const { data } = result
  const toIds = useCallback(
    (keys: string[]): string[] | null => {
      const ids = keys.map((key) => data?.get(key))
      return ids.every((value): value is string => value !== undefined) ? ids : null
    },
    [data]
  )
  return { ...result, toIds }
}

type SaveAdminInput = { id: null; body: CreateAdminRequest } | { id: string; body: UpdateAdminRequest }

export function useSaveAdmin() {
  return useAppMutation<SaveAdminInput, Admin>({
    mutationFn: (input) => (input.id === null ? adminsApi.create(input.body) : adminsApi.update(input.id, input.body)),
    invalidates: () => [queryKeys.admins.lists(), queryKeys.admins.options()],
    successMessage: sharedLabels.toasts.saved,
  })
}

export function useToggleAdmin(enable: boolean) {
  return useAppMutation({
    mutationFn: (adminId: string) => adminsApi.update(adminId, { status: enable ? "active" : "disabled" }),
    invalidates: () => [queryKeys.admins.lists()],
    successMessage: enable ? sharedLabels.toasts.adminEnabled : sharedLabels.toasts.adminDisabled,
  })
}

export function useReplacePermissions(adminId: string) {
  return useAppMutation({
    mutationFn: (permissionIds: string[]) => adminsApi.replacePermissions(adminId, permissionIds),
    invalidates: () => [queryKeys.admins.lists()],
    successMessage: sharedLabels.toasts.permissionsSaved,
  })
}
