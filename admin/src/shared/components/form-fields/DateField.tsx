/**
 * @component DateField
 * @feature shared
 * @purpose Labeled date input using the browser's native date picker.
 * @props FormFieldBaseProps + native input props. Value format is ISO `YYYY-MM-DD`.
 * @rules Decision (Farah, 2026-11-27): native input, no calendar library
 *        (react-day-picker / date-fns not approved). Upgrade later if needed.
 * @uses FormField, Input
 * @used-by feature forms and table filters (date ranges)
 */
import { useId, type ComponentProps } from "react"

import { Input } from "@/components/ui/input"
import { FormField, type FormFieldBaseProps } from "@/shared/components/form-fields/FormField"
import { useFieldError } from "@/shared/components/form-fields/server-errors"

export function DateField({
  label,
  description,
  error: localError,
  required,
  apiField,
  id,
  ...inputProps
}: FormFieldBaseProps & Omit<ComponentProps<typeof Input>, "type">) {
  const autoId = useId()
  const error = useFieldError(apiField, localError)
  const fieldId = id ?? autoId
  return (
    <FormField id={fieldId} label={label} description={description} error={error} required={required}>
      <Input
        id={fieldId}
        type="date"
        className="w-full sm:w-fit"
        required={required}
        aria-invalid={error ? true : undefined}
        {...inputProps}
      />
    </FormField>
  )
}
