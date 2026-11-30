/**
 * @schema loginSchema
 * @feature auth
 * @purpose Client-side validation of the admin login form (Zod, approved library).
 * @rules Mirrors only basic input rules; the Backend performs the real authentication.
 *        Identifier is the phone number (Swagger LoginRequest: phone 6–20 chars, format not
 *        specified by the Backend, so no pattern is enforced here).
 * @used-by LoginPage
 */
import { z } from "zod"

import { authLabels } from "@/features/auth/labels"

const v = authLabels.validation

export const loginSchema = z.object({
  phone: z
    .string()
    .trim()
    .min(1, { error: v.phoneRequired })
    .min(6, { error: v.phoneInvalid })
    .max(20, { error: v.phoneInvalid }),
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
