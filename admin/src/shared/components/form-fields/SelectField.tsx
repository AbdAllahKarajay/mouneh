/**
 * @component SelectField
 * @feature shared
 * @purpose Labeled single-choice select.
 * @props FormFieldBaseProps + options [{ value, label }], value, onValueChange, placeholder, disabled.
 * @rules Options come from the caller (backend data or feature labels); none are hardcoded here.
 * @uses FormField, Select
 * @used-by feature forms and table filters
 */
import { useId } from "react"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { FormField, type FormFieldBaseProps } from "@/shared/components/form-fields/FormField"
import { useFieldError } from "@/shared/components/form-fields/server-errors"
import { sharedLabels } from "@/shared/labels"

export type SelectOption = { value: string; label: string; disabled?: boolean }

type SelectFieldProps = FormFieldBaseProps & {
  id?: string
  options: readonly SelectOption[]
  value?: string
  onValueChange: (value: string) => void
  placeholder?: string
  disabled?: boolean
}

export function SelectField({
  label,
  description,
  error: localError,
  required,
  apiField,
  id,
  options,
  value,
  onValueChange,
  placeholder = sharedLabels.fields.selectPlaceholder,
  disabled,
}: SelectFieldProps) {
  const autoId = useId()
  const error = useFieldError(apiField, localError)
  const fieldId = id ?? autoId
  return (
    <FormField id={fieldId} label={label} description={description} error={error} required={required}>
      <Select value={value} onValueChange={onValueChange} disabled={disabled} required={required}>
        <SelectTrigger id={fieldId} className="w-full" aria-invalid={error ? true : undefined}>
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value} disabled={option.disabled}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </FormField>
  )
}
