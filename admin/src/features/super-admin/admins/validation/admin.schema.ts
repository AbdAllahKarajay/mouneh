/**
 * @schema admin form validation
 * @feature super-admin/admins
 * @purpose Client-side validation for creating / editing admins (Zod).
 * @rules Password rule is PROVISIONAL (≥ 8 chars, a letter and a digit) until the Backend
 *        password policy is confirmed (§15 Q5). The Backend validates for real.
 * @used-by AdminFormDialog
 */
import { z } from "zod"

import { adminsLabels } from "@/features/super-admin/admins/labels"

const f = adminsLabels.form

export const adminIdentitySchema = z.object({
  name: z.string().trim().min(1, { error: f.nameRequired }),
  email: z.string().trim().min(1, { error: f.emailRequired }).pipe(z.email({ error: f.emailInvalid })),
})

export const passwordSchema = z
  .string()
  .min(1, { error: f.passwordRequired })
  .refine((value) => value.length >= 8 && /[A-Za-z؀-ۿ]/.test(value) && /\d/.test(value), {
    error: f.passwordWeak,
  })

export type AdminFormErrors = Partial<
  Record<"name" | "email" | "password" | "confirmPassword" | "permissions", string>
>

export function validateAdminForm(
  values: { name: string; email: string; password: string; confirmPassword: string; permissions: string[] },
  mode: "create" | "edit"
): { errors: AdminFormErrors; data: { name: string; email: string } | null } {
  const errors: AdminFormErrors = {}
  const identity = adminIdentitySchema.safeParse({ name: values.name, email: values.email })
  if (!identity.success) {
    for (const issue of identity.error.issues) {
      const key = issue.path[0] as "name" | "email"
      errors[key] ??= issue.message
    }
  }
  if (mode === "create") {
    const password = passwordSchema.safeParse(values.password)
    if (!password.success) errors.password = password.error.issues[0]?.message
    if (!values.confirmPassword) errors.confirmPassword = f.confirmRequired
    else if (values.confirmPassword !== values.password) errors.confirmPassword = f.confirmMismatch
    if (values.permissions.length === 0) errors.permissions = f.permissionsRequired
  }
  return { errors, data: identity.success && Object.keys(errors).length === 0 ? identity.data : null }
}
