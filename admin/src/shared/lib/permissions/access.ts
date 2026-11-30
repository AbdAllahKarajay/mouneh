/**
 * @module access
 * @feature shared
 * @purpose Pure permission checks shared by the sidebar, route guards and page actions.
 * @rules - Super Admin has full access.
 *        - No signed-in admin (null) has no access.
 *        - `requiredPermission` may be a list = any of the keys grants access.
 *        - The Backend is still the final authority; these checks only shape the UI.
 * @used-by usePermission, filterByAccess, RequirePermission, HomeGate
 */
import type { AccessContext, AccessRequirement } from "@/shared/types/access"

export function can(access: AccessContext | null, permission: string): boolean {
  if (!access) return false
  if (access.isSuperAdmin) return true
  return access.permissions.includes(permission)
}

export function canAny(access: AccessContext | null, permissions: readonly string[]): boolean {
  return permissions.some((permission) => can(access, permission))
}

export function meetsRequirement(access: AccessContext | null, requirement: AccessRequirement): boolean {
  if (!access) return false
  if (access.isSuperAdmin) return true
  if (requirement.visibility === "super_admin") return false
  const required = requirement.requiredPermission
  if (!required) return true
  return typeof required === "string" ? can(access, required) : canAny(access, required)
}

export function filterByAccess<T extends AccessRequirement>(items: readonly T[], access: AccessContext | null): T[] {
  return items.filter((item) => meetsRequirement(access, item))
}
