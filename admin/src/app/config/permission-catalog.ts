/**
 * @config PERMISSION_CATALOG
 * @feature app
 * @purpose Labeled permission catalog (groups + permissions) ready for the UI picker.
 * @rules Built from permissions-config.ts (ids) + permissions-labels.ts (labels). When the Backend
 *        catalog is available, replace the source here (single place).
 * @used-by AdminFormDialog, EditPermissionsDialog, admin details
 */
import { PERMISSION_GROUPS } from "@/app/config/permissions-config"
import { permissionGroupLabels, permissionLabels } from "@/app/config/permissions-labels"
import type { PermissionGroup } from "@/shared/types/access"

export const PERMISSION_CATALOG: readonly PermissionGroup[] = PERMISSION_GROUPS.map((group) => ({
  id: group.id,
  label: permissionGroupLabels[group.id],
  permissions: group.permissions.map((key) => ({ key, label: permissionLabels[key] ?? key })),
}))
