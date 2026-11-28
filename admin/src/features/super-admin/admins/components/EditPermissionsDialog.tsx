/**
 * @component EditPermissionsDialog
 * @feature super-admin/admins
 * @purpose Edit an existing admin's custom permissions.
 * @props admin, onClose, onSaved.
 * @rules Not offered for Super Admin accounts (full access) or for the signed-in admin.
 *        Permissions the current admin cannot grant are locked (useGrantablePermissions).
 * @uses FormDialog, PermissionPicker, adminsApi
 * @used-by AdminsPage
 */
import { useState } from "react"

import { PERMISSION_CATALOG } from "@/app/config/permission-catalog"
import { adminsApi } from "@/features/super-admin/admins/api/admins.api"
import { useGrantablePermissions } from "@/features/super-admin/admins/hooks/useGrantablePermissions"
import { adminsLabels as L } from "@/features/super-admin/admins/labels"
import type { Admin } from "@/features/super-admin/admins/types/admin.types"
import { FormDialog } from "@/shared/components/form-dialog/FormDialog"
import { PermissionPicker } from "@/shared/components/permission-picker/PermissionPicker"

export function EditPermissionsDialog({
  admin,
  onClose,
  onSaved,
}: {
  admin: Admin
  onClose: () => void
  onSaved: () => void
}) {
  const { lockedKeys } = useGrantablePermissions()
  const [permissions, setPermissions] = useState<string[]>(admin.permissions)
  const [error, setError] = useState<string | null>(null)

  return (
    <FormDialog
      wide
      title={L.permissionsDialog.title(admin.name)}
      description={L.permissionsDialog.description}
      onClose={onClose}
      onSubmit={async () => {
        if (permissions.length === 0) {
          setError(L.form.permissionsRequired)
          return false
        }
        await adminsApi.updatePermissions(admin.id, { permissions })
        onSaved()
      }}
    >
      <PermissionPicker
        catalog={PERMISSION_CATALOG}
        value={permissions}
        onChange={(next) => {
          setPermissions(next)
          setError(null)
        }}
        lockedKeys={lockedKeys}
      />
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </FormDialog>
  )
}
