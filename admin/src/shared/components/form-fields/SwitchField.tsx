/**
 * @component SwitchField
 * @feature shared
 * @purpose Labeled on/off switch (activate / deactivate, enable / disable).
 * @props FormFieldBaseProps + checked, onCheckedChange, disabled.
 * @uses FormField, Switch
 * @used-by feature forms (delivery zones, payment methods, ...)
 */
import { useId } from "react"

import { Switch } from "@/components/ui/switch"
import { FormField, type FormFieldBaseProps } from "@/shared/components/form-fields/FormField"
import { useFieldError } from "@/shared/components/form-fields/server-errors"

type SwitchFieldProps = FormFieldBaseProps & {
  id?: string
  checked: boolean
  onCheckedChange: (checked: boolean) => void
  disabled?: boolean
}

export function SwitchField({
  label,
  description,
  error: localError,
  required,
  apiField,
  id,
  checked,
  onCheckedChange,
  disabled,
}: SwitchFieldProps) {
  const autoId = useId()
  const error = useFieldError(apiField, localError)
  const fieldId = id ?? autoId
  return (
    <FormField
      id={fieldId}
      orientation="horizontal"
      label={label}
      description={description}
      error={error}
      required={required}
    >
      <Switch
        id={fieldId}
        checked={checked}
        onCheckedChange={onCheckedChange}
        disabled={disabled}
        aria-invalid={error ? true : undefined}
      />
    </FormField>
  )
}
