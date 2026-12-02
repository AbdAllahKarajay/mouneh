/**
 * @module server-errors
 * @feature shared
 * @purpose Carries the Backend's 422 field messages from FormDialog to the form fields.
 * @rules A field shows its own client error first, then the Backend message of its `apiField`.
 *        Mounted fields register their name, so FormDialog lists only messages nobody shows.
 * @used-by FormDialog, form-fields/*
 */
import { createContext, useContext, useEffect } from "react"

export type ServerErrors = {
  fieldErrors: Readonly<Record<string, string>>
  register: (field: string) => () => void
}

export const ServerErrorsContext = createContext<ServerErrors | null>(null)

export function useFieldError(apiField: string | undefined, localError: string | undefined): string | undefined {
  const context = useContext(ServerErrorsContext)
  const register = context?.register

  useEffect(() => (apiField && register ? register(apiField) : undefined), [apiField, register])

  return localError ?? (apiField ? context?.fieldErrors[apiField] : undefined)
}
