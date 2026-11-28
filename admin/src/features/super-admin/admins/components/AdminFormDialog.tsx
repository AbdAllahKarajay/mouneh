/**
 * @component AdminFormDialog
 * @feature super-admin/admins
 * @purpose Add an admin (full name, email, password, confirm password, custom permissions)
 *          or edit an existing admin's name / email.
 * @props admin (null = create), onClose, onSaved.
 * @data Permission catalog from app/config/permission-catalog.ts; save through adminsApi.
 * @rules - Validates required fields, email, password policy and confirmation (Zod).
 *        - Permissions are chosen individually (custom combination, no fixed role).
 *        - Passwords are sent once and never shown again.
 *        - Permission changes for existing admins use EditPermissionsDialog.
 * @uses FormDialog, TextField, PermissionPicker, useGrantablePermissions
 * @used-by AdminsPage
 */
import { useState } from "react"

import { PERMISSION_CATALOG } from "@/app/config/permission-catalog"
import { adminsApi } from "@/features/super-admin/admins/api/admins.api"
import { useGrantablePermissions } from "@/features/super-admin/admins/hooks/useGrantablePermissions"
import { adminsLabels as L } from "@/features/super-admin/admins/labels"
import type { Admin } from "@/features/super-admin/admins/types/admin.types"
import { validateAdminForm, type AdminFormErrors } from "@/features/super-admin/admins/validation/admin.schema"
import { FormDialog } from "@/shared/components/form-dialog/FormDialog"
import { TextField } from "@/shared/components/form-fields/TextField"
import { PermissionPicker } from "@/shared/components/permission-picker/PermissionPicker"

const f = L.form

export function AdminFormDialog({
  admin,
  onClose,
  onSaved,
}: {
  admin: Admin | null
  onClose: () => void
  onSaved: () => void
}) {
  const isCreate = admin === null
  const { lockedKeys } = useGrantablePermissions()
  const [name, setName] = useState(admin?.name ?? "")
  const [email, setEmail] = useState(admin?.email ?? "")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [permissions, setPermissions] = useState<string[]>([])
  const [errors, setErrors] = useState<AdminFormErrors>({})

  async function handleSubmit() {
    const { errors: next, data } = validateAdminForm(
      { name, email, password, confirmPassword, permissions },
      isCreate ? "create" : "edit"
    )
    setErrors(next)
    if (!data) return false
    if (admin === null) {
      await adminsApi.create({ ...data, password, permissions })
    } else {
      await adminsApi.update(admin.id, data)
    }
    onSaved()
  }

  return (
    <FormDialog
      wide={isCreate}
      title={isCreate ? f.createTitle : f.editTitle}
      description={isCreate ? f.createDescription : undefined}
      onClose={onClose}
      onSubmit={handleSubmit}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label={f.name}
          required
          autoComplete="off"
          value={name}
          error={errors.name}
          onChange={(e) => setName(e.target.value)}
        />
        <TextField
          label={f.email}
          required
          type="email"
          dir="ltr"
          autoComplete="off"
          value={email}
          error={errors.email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>
      {isCreate && (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              label={f.password}
              required
              type="password"
              dir="ltr"
              autoComplete="new-password"
              description={f.passwordHint}
              value={password}
              error={errors.password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <TextField
              label={f.confirmPassword}
              required
              type="password"
              dir="ltr"
              autoComplete="new-password"
              value={confirmPassword}
              error={errors.confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-2">
            <span className="text-sm font-medium">
              {f.permissions} <span className="text-destructive">*</span>
            </span>
            <PermissionPicker
              catalog={PERMISSION_CATALOG}
              value={permissions}
              onChange={setPermissions}
              lockedKeys={lockedKeys}
            />
            {errors.permissions && (
              <p role="alert" className="text-sm text-destructive">
                {errors.permissions}
              </p>
            )}
          </div>
        </>
      )}
    </FormDialog>
  )
}
