/**
 * @schema loginSchema
 * @feature auth
 * @purpose Client-side validation of the admin login form (Zod, approved library).
 * @rules Mirrors only basic input rules; the Backend performs the real authentication.
 *        Identifier is the phone number (Swagger LoginRequest: phone 6–20 chars). Farah's rule
 *        (2026-12-05): exactly 10 digits (local, e.g. 09…), or «+», a country code of 1–3 digits and
 *        the number (8–15 digits after «+» in all, E.164). Spaces and dashes are dropped before sending.
 * @used-by LoginPage
 */
import { z } from "zod"

import { authLabels } from "@/features/auth/labels"

const v = authLabels.validation

/** 10 local digits, or + then country code and number (E.164: 8–15 digits). */
const PHONE_PATTERN = /^(?:\d{10}|\+\d{8,15})$/

export const loginSchema = z.object({
  phone: z
    .string()
    .transform((value) => value.replace(/[\s-]/g, ""))
    .pipe(z.string().min(1, { error: v.phoneRequired }).regex(PHONE_PATTERN, { error: v.phoneInvalid })),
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
