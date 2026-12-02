/**
 * @config PERMISSION_CATALOG
 * @feature app
 * @purpose Labeled permission catalog (groups + permissions) ready for the UI picker.
 * @rules Built from permissions-config.ts (keys + implied view keys) + permissions-labels.ts.
 *        The Backend catalog (GET /super-admin/permissions) only maps keys to ids; labels and
 *        sections stay here.
 * @used-by AdminFormDialog, EditPermissionsDialog, admin details
 */
import { IMPLIED_VIEW_PERMISSION, PERMISSION_GROUPS } from "@/app/config/permissions-config"
import { permissionGroupLabels, permissionHints, permissionLabels } from "@/app/config/permissions-labels"
import type { PermissionGroup } from "@/shared/types/access"

export const PERMISSION_CATALOG: readonly PermissionGroup[] = PERMISSION_GROUPS.map((group) => ({
  id: group.id,
  label: permissionGroupLabels[group.id],
  permissions: group.permissions.map((key) => ({
    key,
    label: permissionLabels[key] ?? key,
    implies: IMPLIED_VIEW_PERMISSION[key],
    hint: permissionHints[key],
  })),
}))
