/**
 * @component RoleFormDialog
 * @feature super-admin/roles-permissions
 * @purpose Create or edit a role: name, description and permissions (matrix).
 * @props role (null = create), onClose, onSaved.
 * @data Permissions catalog from the Backend; save through rolesApi.
 * @rules Name and at least one permission are required. The Backend validates the keys and
 *        that an admin cannot grant themself higher permissions.
 * @uses FormDialog, TextField, TextareaField, PermissionMatrix
 * @used-by RolesPage
 */
import { useState } from "react"

import { rolesApi } from "@/features/super-admin/roles-permissions/api/roles.api"
import { PermissionMatrix } from "@/features/super-admin/roles-permissions/components/PermissionMatrix"
import { usePermissionsCatalog } from "@/features/super-admin/roles-permissions/hooks/useRoles"
import { rolesLabels as L } from "@/features/super-admin/roles-permissions/labels"
import type { Role } from "@/features/super-admin/roles-permissions/types/role.types"
import { FormDialog } from "@/shared/components/form-dialog/FormDialog"
import { TextareaField } from "@/shared/components/form-fields/TextareaField"
import { TextField } from "@/shared/components/form-fields/TextField"
import { LoadingState } from "@/shared/components/loading-state/LoadingState"

const f = L.form

export function RoleFormDialog({
  role,
  onClose,
  onSaved,
}: {
  role: Role | null
  onClose: () => void
  onSaved: () => void
}) {
  const catalog = usePermissionsCatalog()
  const [name, setName] = useState(role?.name ?? "")
  const [description, setDescription] = useState(role?.description ?? "")
  const [permissions, setPermissions] = useState<string[]>(role?.permissions ?? [])
  const [errors, setErrors] = useState<{ name?: string; permissions?: string }>({})

  async function handleSubmit() {
    const trimmed = name.trim()
    const next = {
      name: trimmed ? undefined : f.nameRequired,
      permissions: permissions.length ? undefined : f.permissionsRequired,
    }
    setErrors(next)
    if (next.name || next.permissions) return false
    const input = { name: trimmed, description: description.trim() || null, permissions }
    if (role) await rolesApi.update(role.id, input)
    else await rolesApi.create(input)
    onSaved()
  }

  return (
    <FormDialog
      wide
      title={role ? f.editTitle : f.createTitle}
      description={f.description}
      onClose={onClose}
      onSubmit={handleSubmit}
      submitDisabled={catalog.isLoading || Boolean(catalog.error)}
    >
      <TextField label={f.name} required value={name} error={errors.name} onChange={(e) => setName(e.target.value)} />
      <TextareaField label={f.roleDescription} value={description} onChange={(e) => setDescription(e.target.value)} />
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium">
          {f.permissions} <span className="text-destructive">*</span>
        </span>
        {catalog.isLoading ? (
          <LoadingState className="min-h-24" />
        ) : catalog.error ? (
          <p role="alert" className="text-sm text-destructive">
            {L.matrix.catalogError} {catalog.error.message}
          </p>
        ) : (catalog.data ?? []).length === 0 ? (
          <p className="text-sm text-muted-foreground">{L.matrix.catalogEmpty}</p>
        ) : (
          <PermissionMatrix catalog={catalog.data ?? []} value={permissions} onChange={setPermissions} />
        )}
        {errors.permissions && <p className="text-sm text-destructive">{errors.permissions}</p>}
      </div>
    </FormDialog>
  )
}
