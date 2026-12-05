import { useCallback, useLayoutEffect, useRef, useState } from "react"
import type { FieldValues, UseFormReturn } from "react-hook-form"
import { useAuth, useAuthStore } from "@/shared/auth"
import { clearDraft, draftKey, draftScalars, readDraft, writeDraft } from "./form-draft"

type DraftOptions<T extends FieldValues> = { fields: readonly Extract<keyof T, string>[]; keepOnUnmount?: boolean }

/** Persists only explicitly selected scalar fields for the owner that mounted the form. */
export function useFormDraft<T extends FieldValues>(
  name: string | null,
  form: UseFormReturn<T>,
  { fields, keepOnUnmount = false }: DraftOptions<T>,
): () => void {
  const { user } = useAuth()
  const owner = user?.id
  const [initialOwner] = useState(owner)
  const key = name && fields.length && owner === initialOwner ? draftKey(owner, name) : null
  const fieldsRef = useRef(fields)
  const formRef = useRef(form)

  useLayoutEffect(() => {
    if (!key) return
    const current = formRef.current
    const allowed = fieldsRef.current
    const values = current.getValues()
    const saved = draftScalars(readDraft(key), allowed)
    const restored = Object.fromEntries(
      Object.entries(saved).filter(([field, value]) => values[field] === undefined || typeof value === typeof values[field]),
    )
    if (Object.keys(restored).length) current.reset({ ...values, ...restored }, { keepDefaultValues: true })
    const save = () => {
      if (useAuthStore.getState().user?.id === owner) writeDraft(key, draftScalars(current.getValues(), allowed))
    }
    save()
    const subscription = current.watch(save)
    return () => {
      subscription.unsubscribe()
      if (!keepOnUnmount) clearDraft(key)
    }
  }, [key, keepOnUnmount, owner])

  return useCallback(() => {
    if (key) clearDraft(key)
  }, [key])
}
