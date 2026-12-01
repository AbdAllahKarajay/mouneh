/**
 * @module features/auth/lib/form-errors
 * @purpose Turns an ApiError into react-hook-form field errors (422 details) and one general message for the rest.
 * @rules 422 details whose `field` is a form field go under that field; anything else becomes the general message.
 *        429 uses Retry-After when present.
 * @used-by LoginPage, RegisterPage, OtpDialog
 * @spec swagger ErrorResponse / ErrorDetail · docs/figma-auth-report.md ف5
 */
import type { FieldValues, Path, UseFormSetError } from "react-hook-form"
import { toApiError } from "@/shared/api"
import { AUTH_LABELS } from "../labels"

export function applyApiError<T extends FieldValues>(
  err: unknown,
  fields: readonly Path<T>[],
  setError: UseFormSetError<T>,
): string | null {
  const apiError = toApiError(err)
  if (apiError.isRateLimited) return AUTH_LABELS.rateLimited(apiError.retryAfterSeconds)

  if (apiError.isValidation) {
    let unmatched = false
    for (const detail of apiError.details) {
      const field = fields.find((f) => f === detail.field)
      if (field) setError(field, { type: "server", message: detail.message })
      else unmatched = true
    }
    return unmatched || apiError.details.length === 0 ? apiError.message : null
  }
  return apiError.message
}
