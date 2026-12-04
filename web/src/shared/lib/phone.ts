/**
 * @module shared/lib/phone
 * @purpose What may be typed in a phone field, whether it is complete, and the form sent to the API.
 * @rules - Local numbers are exactly 10 digits, whatever they start with (Farah, 2026-12-03) and are sent as "+963XXXXXXXXX" (ف2).
 *        - Customers and recipients abroad type "+" (or 00) and the country code: 8–15 digits (E.164).
 *        - Arabic digits are accepted; anything else is dropped while typing.
 *        - toLocalPhone shows a stored Syrian number the way it is typed (+9639XXXXXXXX → 09XXXXXXXX).
 * @spec swagger PhoneNumber (6–20 chars, E.164 recommended) · docs/figma-auth-report.md ف2
 */
export const SYRIA_DIAL_CODE = "+963"
export const PHONE_ERROR = "رقم الهاتف لازم يكون 10 أرقام، أو رقم دولي يبدأ بـ +."

const LOCAL_DIGITS = 10
const INTERNATIONAL_DIGITS = 15

const toLatinDigits = (text: string) =>
  text.replace(/[٠-٩۰-۹]/g, (digit) => String(digit.charCodeAt(0) & 0xf))

/** Keeps digits (and one leading "+") and cuts what is longer than a phone number. */
export function cleanPhoneInput(input: string): string {
  const text = toLatinDigits(input).replace(/[^\d+]/g, "")
  const digits = text.replace(/\D/g, "")
  if (text.startsWith("+")) return `+${digits.slice(0, INTERNATIONAL_DIGITS)}`
  if (digits.startsWith("00")) return `+${digits.slice(2, 2 + INTERNATIONAL_DIGITS)}`
  if (digits.startsWith("963") && digits.length > LOCAL_DIGITS) return `+${digits.slice(0, INTERNATIONAL_DIGITS)}`
  return digits.slice(0, LOCAL_DIGITS)
}

export function toApiPhone(input: string): string {
  const phone = cleanPhoneInput(input)
  if (!phone) return ""
  // "+9630996…" is a common way to write it: the 0 is not part of the international number.
  if (phone.startsWith("+")) return phone.replace(/^\+9630+/, SYRIA_DIAL_CODE)
  return `${SYRIA_DIAL_CODE}${phone.replace(/^0+/, "")}`
}

/** A number from the API in the form a customer types it: Syrian numbers local, others unchanged. */
export function toLocalPhone(apiPhone: string | null | undefined): string {
  if (!apiPhone) return ""
  const local = apiPhone.match(/^\+963(\d{9})$/)
  return local ? `0${local[1]}` : apiPhone
}

export function isValidPhone(input: string): boolean {
  const phone = cleanPhoneInput(input)
  if (!phone.startsWith("+")) return phone.length === LOCAL_DIGITS
  return /^\+[1-9]\d{7,14}$/.test(toApiPhone(phone))
}
