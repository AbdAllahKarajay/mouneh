/**
 * @component NumberField
 * @feature shared
 * @purpose Labeled numeric input (fees, rates, quantities).
 * @props FormFieldBaseProps + native number input props (min, max, step, value, onChange).
 * @rules Value parsing and business validation stay with the caller; Backend owns final values.
 * @uses FormField, Input
 * @used-by feature forms (amounts, quantities)
 */
import { useId, type ComponentProps } from "react"

import { Input } from "@/components/ui/input"
import { FormField, type FormFieldBaseProps } from "@/shared/components/form-fields/FormField"
import { useFieldError } from "@/shared/components/form-fields/server-errors"

export function NumberField({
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
        type="number"
        inputMode="decimal"
        dir="ltr"
        className="text-end"
        required={required}
        aria-invalid={error ? true : undefined}
        {...inputProps}
      />
    </FormField>
  )
}
