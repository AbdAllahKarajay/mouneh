/**
 * @component TextField
 * @feature shared
 * @purpose Labeled single-line text input with description and error message.
 * @props FormFieldBaseProps + native input props (value, onChange, type, ...).
 * @uses FormField, Input
 * @used-by feature forms
 */
import { useId, type ComponentProps } from "react"

import { Input } from "@/components/ui/input"
import { FormField, type FormFieldBaseProps } from "@/shared/components/form-fields/FormField"
import { useFieldError } from "@/shared/components/form-fields/server-errors"

export function TextField({
  label,
  description,
  error: localError,
  required,
  apiField,
  id,
  ...inputProps
}: FormFieldBaseProps & ComponentProps<typeof Input>) {
  const autoId = useId()
  const error = useFieldError(apiField, localError)
  const fieldId = id ?? autoId
  return (
    <FormField id={fieldId} label={label} description={description} error={error} required={required}>
      <Input
        id={fieldId}
        required={required}
        aria-invalid={error ? true : undefined}
        {...inputProps}
      />
    </FormField>
  )
}
