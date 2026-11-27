/**
 * @hook useRoles, usePermissionsCatalog
 * @feature super-admin/roles-permissions
 * @purpose Roles list and the Backend permissions catalog.
 * @data rolesApi through useApiQuery.
 * @rules No UI logic.
 * @used-by RolesPage, RoleFormDialog, RoleDetailsDialog
 */
import { useCallback } from "react"

import { rolesApi } from "@/features/super-admin/roles-permissions/api/roles.api"
import { useApiQuery } from "@/shared/hooks/useApiQuery"

export function useRoles() {
  const fetcher = useCallback((signal: AbortSignal) => rolesApi.list(signal), [])
  return useApiQuery("roles:list", fetcher)
}

export function usePermissionsCatalog() {
  const fetcher = useCallback((signal: AbortSignal) => rolesApi.permissionsCatalog(signal), [])
  return useApiQuery("roles:permissions-catalog", fetcher)
}
