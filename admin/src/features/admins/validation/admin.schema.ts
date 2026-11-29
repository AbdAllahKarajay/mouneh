/**
 * @schema admin form validation
 * @feature admins
 * @purpose Client-side checks for creating / editing an admin (Zod), mirroring the Swagger limits:
 *          first / last name 1–100, phone 6–20 (format not specified), password 8–128.
 * @rules - The Backend validates for real (422 field errors, 409 duplicate phone).
 *        - Create: password + confirmation required, at least one permission.
 *        - Edit: password optional (only to reset it); confirmation required when it is set.
 * @used-by AdminFormDialog
 */
import { z } from "zod"

import { adminsLabels } from "@/features/admins/labels"
import type { AdminFormValues } from "@/features/admins/types/admin.types"

const f = adminsLabels.form

const identitySchema = z.object({
  first_name: z.string().trim().min(1, { error: f.firstNameRequired }).max(100, { error: f.tooLong }),
  last_name: z.string().trim().min(1, { error: f.lastNameRequired }).max(100, { error: f.tooLong }),
  phone: z.string().trim().min(1, { error: f.phoneRequired }).min(6, { error: f.phoneInvalid }).max(20, { error: f.phoneInvalid }),
})

const passwordSchema = z.string().min(8, { error: f.passwordWeak }).max(128, { error: f.passwordWeak })

export type AdminFormErrors = Partial<Record<keyof AdminFormValues | "confirmPassword" | "permissions", string>>

export function validateAdminForm(
  values: AdminFormValues & { confirmPassword: string; permissionCount: number },
  mode: "create" | "edit"
): AdminFormErrors {
  const errors: AdminFormErrors = {}
  const identity = identitySchema.safeParse(values)
  if (!identity.success) {
    for (const issue of identity.error.issues) {
      const key = issue.path[0] as keyof AdminFormValues
      errors[key] ??= issue.message
    }
  }
  const passwordSet = values.password.length > 0
  if (mode === "create" && !passwordSet) errors.password = f.passwordRequired
  if (passwordSet) {
    const password = passwordSchema.safeParse(values.password)
    if (!password.success) errors.password = password.error.issues[0]?.message
    if (!values.confirmPassword) errors.confirmPassword = f.confirmRequired
    else if (values.confirmPassword !== values.password) errors.confirmPassword = f.confirmMismatch
  }
  if (mode === "create" && values.permissionCount === 0) errors.permissions = f.permissionsRequired
  return errors
}
