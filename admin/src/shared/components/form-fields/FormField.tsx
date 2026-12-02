/**
 * @component FormField
 * @feature shared
 * @purpose Layout wrapper for one form control: label, required mark, description, error.
 * @props id (links label ↔ control), label, description, error, required, children.
 * @rules No validation logic; the caller passes the error message to display.
 * @uses Field, FieldLabel, FieldDescription, FieldError
 * @used-by TextField, NumberField, TextareaField, DateField, SelectField, SwitchField
 */
import type { ReactNode } from "react"

import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field"

export type FormFieldBaseProps = {
  label: string
  description?: string
  error?: string
  required?: boolean
  /** Backend field name: shows that field's 422 message (FormDialog provides it). */
  apiField?: string
}

export function FormField({
  id,
  label,
  description,
  error,
  required,
  orientation = "vertical",
  children,
}: Omit<FormFieldBaseProps, "apiField"> & {
  id: string
  orientation?: "vertical" | "horizontal"
  children: ReactNode
}) {
  const labelNode = (
    <FieldLabel htmlFor={id}>
      {label}
      {required && (
        <span aria-hidden="true" className="text-destructive">
          *
        </span>
      )}
    </FieldLabel>
  )

  if (orientation === "horizontal") {
    return (
      <Field orientation="horizontal" data-invalid={error ? true : undefined}>
        {children}
        <FieldContent>
          {labelNode}
          {description && <FieldDescription>{description}</FieldDescription>}
          {error && <FieldError>{error}</FieldError>}
        </FieldContent>
      </Field>
    )
  }

  return (
    <Field data-invalid={error ? true : undefined}>
      {labelNode}
      {children}
      {description && <FieldDescription>{description}</FieldDescription>}
      {error && <FieldError>{error}</FieldError>}
    </Field>
  )
}
