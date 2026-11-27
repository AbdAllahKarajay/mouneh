/**
 * @component AssignRoleDialog
 * @feature super-admin/admins
 * @purpose Assign a role to a regular admin (concept §12: assign role to admin).
 * @props admin, onClose, onSaved.
 * @rules Not offered for Super Admin accounts or for the signed-in admin themself.
 * @uses FormDialog, SelectField, useRoleOptions
 * @used-by AdminsPage
 */
import { useState } from "react"

import { adminsApi } from "@/features/super-admin/admins/api/admins.api"
import { useRoleOptions } from "@/features/super-admin/admins/hooks/useAdmins"
import { adminsLabels as L } from "@/features/super-admin/admins/labels"
import type { Admin } from "@/features/super-admin/admins/types/admin.types"
import { FormDialog } from "@/shared/components/form-dialog/FormDialog"
import { SelectField } from "@/shared/components/form-fields/SelectField"

export function AssignRoleDialog({
  admin,
  onClose,
  onSaved,
}: {
  admin: Admin
  onClose: () => void
  onSaved: () => void
}) {
  const roles = useRoleOptions()
  const [roleId, setRoleId] = useState<string | undefined>(admin.role_id ?? undefined)
  const [error, setError] = useState<string | undefined>()

  return (
    <FormDialog
      title={L.assignRole.title(admin.name)}
      description={L.assignRole.description}
      onClose={onClose}
      submitDisabled={roles.isLoading || Boolean(roles.error)}
      onSubmit={async () => {
        if (!roleId) {
          setError(L.form.roleRequired)
          return false
        }
        await adminsApi.assignRole(admin.id, { role_id: roleId })
        onSaved()
      }}
    >
      {roles.error ? (
        <p role="alert" className="text-sm text-destructive">
          {L.form.rolesError} {roles.error.message}
        </p>
      ) : (
        <SelectField
          label={L.form.role}
          required
          options={(roles.data ?? []).map((role) => ({ value: role.id, label: role.name }))}
          value={roleId}
          onValueChange={setRoleId}
          error={error}
          disabled={roles.isLoading}
        />
      )}
    </FormDialog>
  )
}
