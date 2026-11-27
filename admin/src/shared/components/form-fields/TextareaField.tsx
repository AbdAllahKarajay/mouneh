/**
 * @component TextareaField
 * @feature shared
 * @purpose Labeled multi-line text input (notes, reasons, descriptions).
 * @props FormFieldBaseProps + native textarea props.
 * @uses FormField, Textarea
 * @used-by feature forms
 */
import { useId, type ComponentProps } from "react"

import { Textarea } from "@/components/ui/textarea"
import { FormField, type FormFieldBaseProps } from "@/shared/components/form-fields/FormField"

export function TextareaField({
  label,
  description,
  error,
  required,
  id,
  ...textareaProps
}: FormFieldBaseProps & ComponentProps<typeof Textarea>) {
  const autoId = useId()
  const fieldId = id ?? autoId
  return (
    <FormField id={fieldId} label={label} description={description} error={error} required={required}>
      <Textarea
        id={fieldId}
        required={required}
        aria-invalid={error ? true : undefined}
        {...textareaProps}
      />
    </FormField>
  )
}
