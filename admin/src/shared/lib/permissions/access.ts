/**
 * @module access
 * @feature shared
 * @purpose Pure permission checks shared by the sidebar, route guards and actions.
 * @rules - Super Admin has full access.
 *        - No signed-in admin (null) has no access.
 *        - The Backend is still the final authority; these checks only shape the UI.
 * @used-by usePermission, filterByAccess, RequirePermission
 */
import type { AccessContext, AccessRequirement } from "@/shared/types/access"

export function can(access: AccessContext | null, permission: string): boolean {
  if (!access) return false
  if (access.isSuperAdmin) return true
  return access.permissions.includes(permission)
}

export function meetsRequirement(
  access: AccessContext | null,
  requirement: AccessRequirement
): boolean {
  if (!access) return false
  if (access.isSuperAdmin) return true
  if (requirement.visibility === "super_admin") return false
  if (!requirement.requiredPermission) return true
  return can(access, requirement.requiredPermission)
}

export function filterByAccess<T extends AccessRequirement>(
  items: readonly T[],
  access: AccessContext | null
): T[] {
  return items.filter((item) => meetsRequirement(access, item))
}
