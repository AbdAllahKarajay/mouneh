/**
 * @component AdminFormDialog
 * @feature admins
 * @purpose Add an admin (first / last name, phone, initial password + confirmation, permissions)
 *          or edit an existing admin's name / phone, with an optional password reset.
 * @props admin (null = create), onClose.
 * @data POST /super-admin/admins (permission_ids from the catalogue) or PATCH /super-admin/admins/{id}.
 * @rules - Validates the Swagger limits (validateAdminForm); the Backend validates for real.
 *        - Passwords are sent once and never shown again. The account is created active.
 *        - Permission changes for existing admins use EditPermissionsDialog.
 * @uses FormDialog, TextField, PermissionPicker, usePermissionCatalog, useSaveAdmin
 * @used-by AdminsPage
 */
import { useState } from "react"

import { PERMISSION_CATALOG } from "@/app/config/permission-catalog"
import { usePermissionCatalog, useSaveAdmin } from "@/features/admins/hooks/useAdmins"
import { adminsLabels as L } from "@/features/admins/labels"
import type { Admin, AdminFormValues } from "@/features/admins/types/admin.types"
import { validateAdminForm, type AdminFormErrors } from "@/features/admins/validation/admin.schema"
import { FormDialog } from "@/shared/components/form-dialog/FormDialog"
import { TextField } from "@/shared/components/form-fields/TextField"
import { PermissionPicker } from "@/shared/components/permission-picker/PermissionPicker"
import { ApiError } from "@/shared/lib/api/api-error"

const f = L.form

export function AdminFormDialog({ admin, onClose }: { admin: Admin | null; onClose: () => void }) {
  const isCreate = admin === null
  const catalog = usePermissionCatalog()
  const save = useSaveAdmin()
  const [values, setValues] = useState<AdminFormValues>({
    first_name: admin?.first_name ?? "",
    last_name: admin?.last_name ?? "",
    phone: admin?.phone ?? "",
    password: "",
  })
  const [confirmPassword, setConfirmPassword] = useState("")
  const [permissions, setPermissions] = useState<string[]>([])
  const [errors, setErrors] = useState<AdminFormErrors>({})

  const set = (field: keyof AdminFormValues) => (event: { target: { value: string } }) =>
    setValues((current) => ({ ...current, [field]: event.target.value }))

  async function handleSubmit() {
    const next = validateAdminForm({ ...values, confirmPassword, permissionCount: permissions.length }, isCreate ? "create" : "edit")
    setErrors(next)
    if (Object.keys(next).length > 0) return false

    const identity = {
      first_name: values.first_name.trim(),
      last_name: values.last_name.trim(),
      phone: values.phone.trim(),
    }
    if (admin === null) {
      const permissionIds = catalog.toIds(permissions)
      if (!permissionIds) throw new ApiError("unknown", { message: catalog.error ? f.catalogueError : f.catalogueMismatch })
      await save.run({ id: null, body: { ...identity, password: values.password, permission_ids: permissionIds } })
    } else {
      await save.run({ id: admin.id, body: values.password ? { ...identity, password: values.password } : identity })
    }
  }

  return (
    <FormDialog
      wide={isCreate}
      title={isCreate ? f.createTitle : f.editTitle}
      description={isCreate ? f.createDescription : undefined}
      onClose={onClose}
      onSubmit={handleSubmit}
      submitDisabled={isCreate && catalog.isLoading}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label={f.firstName} apiField="first_name" required maxLength={100} autoComplete="off" value={values.first_name} error={errors.first_name} onChange={set("first_name")} />
        <TextField label={f.lastName} apiField="last_name" required maxLength={100} autoComplete="off" value={values.last_name} error={errors.last_name} onChange={set("last_name")} />
        <TextField
          label={f.phone}
          apiField="phone"
          description={f.phoneHint}
          required
          type="tel"
          dir="ltr"
          maxLength={20}
          autoComplete="off"
          value={values.phone}
          error={errors.phone}
          onChange={set("phone")}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label={isCreate ? f.password : f.newPassword}
          apiField="password"
          description={isCreate ? f.passwordHint : f.newPasswordHint}
          required={isCreate}
          type="password"
          dir="ltr"
          maxLength={128}
          autoComplete="new-password"
          value={values.password}
          error={errors.password}
          onChange={set("password")}
        />
        <TextField
          label={f.confirmPassword}
          required={isCreate || values.password.length > 0}
          type="password"
          dir="ltr"
          autoComplete="new-password"
          value={confirmPassword}
          error={errors.confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
        />
      </div>
      {isCreate && (
        <div className="flex flex-col gap-2">
          <span className="text-sm font-medium">
            {f.permissions} <span className="text-destructive">*</span>
          </span>
          <PermissionPicker catalog={PERMISSION_CATALOG} value={permissions} onChange={setPermissions} />
          {errors.permissions && (
            <p role="alert" className="text-sm text-destructive">
              {errors.permissions}
            </p>
          )}
          {catalog.error && (
            <p role="alert" className="text-sm text-destructive">
              {f.catalogueError} {catalog.error.message}
            </p>
          )}
        </div>
      )}
    </FormDialog>
  )
}
