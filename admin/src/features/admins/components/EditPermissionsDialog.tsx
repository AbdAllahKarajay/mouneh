/**
 * @component EditPermissionsDialog
 * @feature admins
 * @purpose Replace an admin's permissions (the 24-key matrix grouped in 7 sections).
 * @props admin, onClose.
 * @data PUT /super-admin/admins/{id}/permissions with permission_ids from the catalogue.
 * @rules - Not offered for Super Admin accounts (full access) or for the signed-in admin.
 *        - Full replacement. The picker already adds the view key an edit key needs; the Backend adds it too
 *          (2026-12-05), and the list refetches after saving, so it shows what the server stored.
 * @uses FormDialog, PermissionPicker, usePermissionCatalog, useReplacePermissions
 * @used-by AdminsPage
 */
import { useState } from "react"

import { PERMISSION_CATALOG } from "@/app/config/permission-catalog"
import { usePermissionCatalog, useReplacePermissions } from "@/features/admins/hooks/useAdmins"
import { adminsLabels as L } from "@/features/admins/labels"
import type { Admin } from "@/features/admins/types/admin.types"
import { FormDialog } from "@/shared/components/form-dialog/FormDialog"
import { PermissionPicker } from "@/shared/components/permission-picker/PermissionPicker"
import { ApiError } from "@/shared/lib/api/api-error"

export function EditPermissionsDialog({ admin, onClose }: { admin: Admin; onClose: () => void }) {
  const catalog = usePermissionCatalog()
  const replace = useReplacePermissions(admin.id)
  const [permissions, setPermissions] = useState<string[]>(admin.permissions)
  const [error, setError] = useState<string | null>(null)

  return (
    <FormDialog
      wide
      title={L.permissionsDialog.title(admin.name)}
      description={L.permissionsDialog.description}
      onClose={onClose}
      submitDisabled={catalog.isLoading}
      onSubmit={async () => {
        if (permissions.length === 0) {
          setError(L.form.permissionsRequired)
          return false
        }
        const ids = catalog.toIds(permissions)
        if (!ids) throw new ApiError("unknown", { message: catalog.error ? L.form.catalogueError : L.form.catalogueMismatch })
        await replace.run(ids)
      }}
    >
      <PermissionPicker
        catalog={PERMISSION_CATALOG}
        value={permissions}
        onChange={(next) => {
          setPermissions(next)
          setError(null)
        }}
      />
      {(error || catalog.error) && (
        <p role="alert" className="text-sm text-destructive">
          {error ?? `${L.form.catalogueError} ${catalog.error?.message ?? ""}`}
        </p>
      )}
    </FormDialog>
  )
}
