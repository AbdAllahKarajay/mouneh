/**
 * @hook usePermission
 * @feature shared
 * @purpose Exposes `can(permissionKey)` and `canAccess(requirement)` for the current admin.
 * @data Reads AccessContext from AccessReactContext (provided by AuthProvider; null = not signed in).
 * @rules No UI logic. Permission keys come from app/config/permissions-config.ts.
 * @uses access.ts
 * @used-by AppSidebar, RequirePermission, feature actions
 */
import { useCallback, useContext } from "react"

import { AccessReactContext } from "@/shared/lib/auth/access-context"
import { can as canWith, meetsRequirement } from "@/shared/lib/permissions/access"
import type { AccessRequirement } from "@/shared/types/access"

export function useAccess() {
  return useContext(AccessReactContext)
}

export function usePermission() {
  const access = useAccess()

  const can = useCallback(
    (permission: string) => canWith(access, permission),
    [access]
  )
  const canAccess = useCallback(
    (requirement: AccessRequirement) => meetsRequirement(access, requirement),
    [access]
  )

  return { access, can, canAccess }
}
