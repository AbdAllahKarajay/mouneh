/**
 * @module shared/lib/phone-event
 * @purpose Rewrites a phone input's text to what cleanPhoneInput keeps, before the form reads it. The caret stays in place.
 * @used-by PhoneField (shared/ui/form), PhoneInput (auth)
 */
import type { ChangeEvent } from "react"
import { cleanPhoneInput } from "./phone"

export function cleanPhoneEvent({ currentTarget: input }: ChangeEvent<HTMLInputElement>) {
  const clean = cleanPhoneInput(input.value)
  if (clean === input.value) return
  const caret = cleanPhoneInput(input.value.slice(0, input.selectionStart ?? input.value.length)).length
  input.value = clean
  input.setSelectionRange(caret, caret)
}
