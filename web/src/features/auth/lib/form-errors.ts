/**
 * @module features/auth/lib/form-errors
 * @purpose Turns an ApiError into react-hook-form field errors (422 details) and one general message for the rest.
 * @rules 422 details whose `field` is a form field go under that field; anything else becomes the general message.
 *        429 uses Retry-After when present.
 *        The backend sends 422 texts in English, so details are shown with our Arabic text per field; any other
 *        non-Arabic message falls back to a generic Arabic one (the site is Arabic only).
 * @used-by useLoginForm, useRegisterFlow, useForgotPasswordFlow, RegisterOtpStep
 * @spec swagger ErrorResponse / ErrorDetail · docs/figma-auth-report.md ف5
 */
import type { FieldValues, Path, UseFormSetError } from "react-hook-form"
import { toApiError } from "@/shared/api"
import { AUTH_LABELS } from "../labels"

const V = AUTH_LABELS.validation
const isArabic = (text: string) => /[\u0600-\u06FF]/.test(text)

const FIELD_MESSAGES: Record<string, string> = {
  first_name: V.nameInvalid,
  last_name: V.nameInvalid,
  phone: V.phoneInvalid,
  password: V.passwordInvalid,
  accept_terms: V.termsRequired,
  code: V.otpLength,
}

/** Arabic message for any failed request (never the backend's English text). */
export function userMessage(err: unknown): string {
  const e = toApiError(err)
  if (e.isRateLimited) return AUTH_LABELS.rateLimited(e.retryAfterSeconds)
  if (e.isValidation) {
    const field = e.details.find((d) => d.field && d.field in FIELD_MESSAGES)?.field
    if (field) return FIELD_MESSAGES[field]
  }
  return isArabic(e.message) ? e.message : AUTH_LABELS.genericError
}

export function applyApiError<T extends FieldValues>(
  err: unknown,
  fields: readonly Path<T>[],
  setError: UseFormSetError<T>,
): string | null {
  const apiError = toApiError(err)

  if (apiError.isValidation) {
    let unmatched = false
    for (const detail of apiError.details) {
      const field = fields.find((f) => f === detail.field)
      if (field) setError(field, { type: "server", message: FIELD_MESSAGES[field] ?? V.invalid })
      else unmatched = true
    }
    return unmatched || apiError.details.length === 0 ? AUTH_LABELS.genericError : null
  }
  return userMessage(apiError)
}
