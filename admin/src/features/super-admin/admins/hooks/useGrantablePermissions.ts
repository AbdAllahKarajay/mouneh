/**
 * @hook useGrantablePermissions
 * @feature super-admin/admins
 * @purpose Which catalog permissions the signed-in admin may grant to others.
 * @rules Super Admin may grant everything. A delegated admin (with admins.* permissions) may
 *        only grant permissions they hold themselves — the others are shown locked.
 *        The Backend must enforce the same rule.
 * @uses usePermission, ALL_PERMISSION_KEYS
 * @used-by AdminFormDialog, EditPermissionsDialog
 */
import { ALL_PERMISSION_KEYS } from "@/app/config/permissions-config"
import { usePermission } from "@/shared/hooks/usePermission"

export function useGrantablePermissions() {
  const { access, isSuperAdmin } = usePermission()
  if (isSuperAdmin || !access) return { lockedKeys: [] as string[] }
  return { lockedKeys: ALL_PERMISSION_KEYS.filter((key) => !access.permissions.includes(key)) }
}
