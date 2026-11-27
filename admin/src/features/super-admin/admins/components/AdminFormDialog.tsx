/**
 * @component AdminFormDialog
 * @feature super-admin/admins
 * @purpose Create an admin (name, email, role) or edit an admin's name / email.
 * @props admin (null = create), onClose, onSaved.
 * @data Roles from useRoleOptions; save through adminsApi.
 * @rules Zod validation; the Backend validates uniqueness and the password flow (§15 Q5).
 *        Role changes on existing admins use AssignRoleDialog.
 * @uses FormDialog, TextField, SelectField
 * @used-by AdminsPage
 */
import { useState } from "react"
import { z } from "zod"

import { adminsApi } from "@/features/super-admin/admins/api/admins.api"
import { useRoleOptions } from "@/features/super-admin/admins/hooks/useAdmins"
import { adminsLabels as L } from "@/features/super-admin/admins/labels"
import type { Admin } from "@/features/super-admin/admins/types/admin.types"
import { FormDialog } from "@/shared/components/form-dialog/FormDialog"
import { SelectField } from "@/shared/components/form-fields/SelectField"
import { TextField } from "@/shared/components/form-fields/TextField"

const f = L.form

const schema = z.object({
  name: z.string().trim().min(1, { error: f.nameRequired }),
  email: z.string().trim().min(1, { error: f.emailRequired }).pipe(z.email({ error: f.emailInvalid })),
})

type Errors = Partial<Record<"name" | "email" | "role", string>>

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
  const roles = useRoleOptions()
  const [name, setName] = useState(admin?.name ?? "")
  const [email, setEmail] = useState(admin?.email ?? "")
  const [roleId, setRoleId] = useState<string | undefined>()
  const [errors, setErrors] = useState<Errors>({})

  const roleOptions = (roles.data ?? []).map((role) => ({ value: role.id, label: role.name }))

  async function handleSubmit() {
    const parsed = schema.safeParse({ name, email })
    const next: Errors = {}
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as "name" | "email"
        next[key] ??= issue.message
      }
    }
    if (isCreate && !roleId) next.role = f.roleRequired
    setErrors(next)
    if (!parsed.success || Object.keys(next).length > 0) return false

    if (isCreate) {
      await adminsApi.create({ name: parsed.data.name, email: parsed.data.email, role_id: roleId! })
    } else {
      await adminsApi.update(admin.id, { name: parsed.data.name, email: parsed.data.email })
    }
    onSaved()
  }

  return (
    <FormDialog
      title={isCreate ? f.createTitle : f.editTitle}
      description={isCreate ? f.createDescription : undefined}
      onClose={onClose}
      onSubmit={handleSubmit}
      submitDisabled={isCreate && (roles.isLoading || Boolean(roles.error) || roleOptions.length === 0)}
    >
      <TextField label={f.name} required value={name} error={errors.name} onChange={(e) => setName(e.target.value)} />
      <TextField
        label={f.email}
        required
        type="email"
        dir="ltr"
        value={email}
        error={errors.email}
        onChange={(e) => setEmail(e.target.value)}
      />
      {isCreate &&
        (roles.error ? (
          <p role="alert" className="text-sm text-destructive">
            {f.rolesError} {roles.error.message}
          </p>
        ) : !roles.isLoading && roleOptions.length === 0 ? (
          <p className="text-sm text-muted-foreground">{f.noRoles}</p>
        ) : (
          <SelectField
            label={f.role}
            required
            options={roleOptions}
            value={roleId}
            onValueChange={setRoleId}
            error={errors.role}
            disabled={roles.isLoading}
          />
        ))}
    </FormDialog>
  )
}
