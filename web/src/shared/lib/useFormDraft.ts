/**
 * @hook useFormDraft
 * @module shared/lib
 * @purpose Keeps a react-hook-form form's typed values across a refresh, and puts them back when the form opens again.
 * @rules - Call right after useForm. On mount the saved values replace the defaults, field by field, only when the
 *          field still exists with the same type (an older draft never breaks the form). The defaults stay the
 *          defaults, so isDirty still compares with them.
 *        - Every change is saved. A refresh runs no React cleanup, so the draft is there after it; closing the form
 *          (cancel, dialog closed, saved, another page) unmounts it and forgets the draft, unless keepOnUnmount (the
 *          checkout keeps its steps until the order is placed, also through a login after an expired session).
 *        - The values are written again on mount, so StrictMode's test unmount does not lose them.
 *        - The returned function forgets the draft now (after a successful send while the form stays open).
 *        - `omit` lists fields that are never stored (passwords, OTP codes). name = null turns it off.
 * @data sessionStorage via shared/lib/form-draft
 * @used-by AddressForm, ProfileDialogs, auth forms, checkout step forms
 */
import { useCallback, useLayoutEffect, useRef } from "react"
import type { FieldValues, Path, UseFormReturn } from "react-hook-form"
import { useAuth } from "@/shared/auth"
import { clearDraft, draftKey, readDraft, writeDraft } from "./form-draft"

function withoutOmitted(values: Record<string, unknown>, omit: readonly string[]) {
  return Object.fromEntries(Object.entries(values).filter(([field]) => !omit.includes(field)))
}

type DraftOptions<T extends FieldValues> = { omit?: readonly Path<T>[]; keepOnUnmount?: boolean }

export function useFormDraft<T extends FieldValues>(
  name: string | null,
  form: UseFormReturn<T>,
  { omit = [], keepOnUnmount = false }: DraftOptions<T> = {},
): () => void {
  const { user } = useAuth()
  const key = name ? draftKey(user?.id, name) : null
  const omitRef = useRef(omit)
  const formRef = useRef(form)

  useLayoutEffect(() => {
    if (!key) return
    const current = formRef.current
    const skip = omitRef.current as readonly string[]
    const saved = readDraft<Record<string, unknown>>(key)
    if (saved && typeof saved === "object") {
      const values = current.getValues() as Record<string, unknown>
      const restored = Object.fromEntries(
        Object.entries(saved).filter(
          ([field, value]) => !skip.includes(field) && field in values && typeof value === typeof values[field],
        ),
      )
      if (Object.keys(restored).length) current.reset({ ...values, ...restored } as T, { keepDefaultValues: true })
    }
    const save = (values: unknown) => writeDraft(key, withoutOmitted(values as Record<string, unknown>, skip))
    save(current.getValues())
    const subscription = current.watch(save)
    return () => {
      subscription.unsubscribe()
      if (!keepOnUnmount) clearDraft(key)
    }
  }, [key, keepOnUnmount])

  return useCallback(() => {
    if (key) clearDraft(key)
  }, [key])
}
