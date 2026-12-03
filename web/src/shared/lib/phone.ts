/**
 * @module shared/lib/phone
 * @purpose What may be typed in a phone field, whether it is complete, and the form sent to the API.
 * @rules - Local numbers are exactly 10 digits starting with 09 (Farah, 2026-12-03) and are sent as "+963XXXXXXXXX" (ف2).
 *        - Customers and recipients abroad type "+" (or 00) and the country code: 8–15 digits (E.164).
 *        - Arabic digits are accepted; anything else is dropped while typing.
 * @spec swagger PhoneNumber (6–20 chars, E.164 recommended) · docs/figma-auth-report.md ف2
 */
export const SYRIA_DIAL_CODE = "+963"
export const PHONE_ERROR = "رقم الهاتف لازم يكون 10 أرقام ويبدأ بـ 09، أو رقم دولي يبدأ بـ +."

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
  if (digits.startsWith("963")) return `+${digits.slice(0, INTERNATIONAL_DIGITS)}`
  return digits.slice(0, LOCAL_DIGITS)
}

export function toApiPhone(input: string): string {
  const phone = cleanPhoneInput(input)
  if (!phone) return ""
  // "+9630996…" is a common way to write it: the 0 is not part of the international number.
  if (phone.startsWith("+")) return phone.replace(/^\+9630+/, SYRIA_DIAL_CODE)
  return `${SYRIA_DIAL_CODE}${phone.replace(/^0+/, "")}`
}

export function isValidPhone(input: string): boolean {
  const phone = cleanPhoneInput(input)
  if (!phone.startsWith("+")) return /^09\d{8}$/.test(phone)
  const api = toApiPhone(phone)
  return api.startsWith(SYRIA_DIAL_CODE) ? /^\+9639\d{8}$/.test(api) : /^\+[1-9]\d{7,14}$/.test(api)
}
