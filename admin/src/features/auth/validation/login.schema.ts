/**
 * @schema loginSchema
 * @feature auth
 * @purpose Client-side validation of the admin login form (Zod, approved library).
 * @rules Mirrors only basic input rules; the Backend performs the real authentication.
 *        Identifier is email per the PROPOSED auth contract (switch here if it becomes username).
 * @used-by LoginPage
 */
import { z } from "zod"

import { authLabels } from "@/features/auth/labels"

const v = authLabels.validation

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, { error: v.emailRequired })
    .pipe(z.email({ error: v.emailInvalid })),
  password: z.string().min(1, { error: v.passwordRequired }),
})

export type LoginFormValues = z.infer<typeof loginSchema>

export type LoginFieldErrors = Partial<Record<keyof LoginFormValues, string>>

export function validateLogin(values: LoginFormValues) {
  const result = loginSchema.safeParse(values)
  if (result.success) return { data: result.data, errors: {} as LoginFieldErrors }

  const errors: LoginFieldErrors = {}
  for (const issue of result.error.issues) {
    const field = issue.path[0] as keyof LoginFormValues
    if (field && !errors[field]) errors[field] = issue.message
  }
  return { data: null, errors }
}
