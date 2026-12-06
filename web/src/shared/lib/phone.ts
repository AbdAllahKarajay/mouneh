/**
 * @module shared/lib/phone
 * @purpose What may be typed in a phone field, whether it is complete, and the form sent to the API.
 * @rules - Local numbers are Syrian mobiles: 09 and 8 more digits (10 in all), sent as "+9639XXXXXXXX" (ف2). Typed with
 *          +963 they must be the same mobile: +963 9XXXXXXXX (Farah, 2026-12-06; was any 10 digits since 2026-12-03).
 *        - Other countries: "+" (or 00) and the country code, 8–15 digits in all (E.164). No per-country length check
 *          (that would need libphonenumber).
 *        - isInternationalPhone: "+" and a country code only.
 *        - The recipient abroad of a shipping order (isAbroadPhone / toAbroadApiPhone, Farah 2026-12-06): "+" and the
 *          country code, or a local number of that country starting with 0 (7–10 digits), sent as typed: it is not a
 *          Syrian number, so no +963 is added (the API only asks 6–20 characters).
 *        - Arabic digits are accepted; anything else is dropped while typing.
 *        - toLocalPhone shows a stored Syrian number the way it is typed (+9639XXXXXXXX → 09XXXXXXXX).
 * @spec swagger PhoneNumber (6–20 chars, E.164 recommended) · docs/figma-auth-report.md ف2
 */
export const SYRIA_DIAL_CODE = "+963"
export const PHONE_ERROR = "رقم الهاتف لازم يبدأ بـ 09 ويكون 10 أرقام، أو رقم دولي يبدأ بـ + ورمز الدولة."
export const INTERNATIONAL_PHONE_ERROR = "رقم المستلم لازم يبدأ بـ + ورمز الدولة، أو بـ 0 كرقم محلي ببلد المستلم."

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
  if (!phone.startsWith("+")) return phone.length === LOCAL_DIGITS && phone.startsWith("09")
  return isInternationalPhone(phone)
}

/** "+" and a country code: a Syrian one must be a mobile (+963 9XXXXXXXX), others 8–15 digits. */
export function isInternationalPhone(input: string): boolean {
  const phone = cleanPhoneInput(input)
  if (!phone.startsWith("+")) return false
  const api = toApiPhone(phone)
  if (api.startsWith(SYRIA_DIAL_CODE)) return /^\+9639\d{8}$/.test(api)
  return /^\+[1-9]\d{7,14}$/.test(api)
}

/** The recipient abroad: "+" and a country code, or a local number of their country starting with 0. */
export function isAbroadPhone(input: string): boolean {
  const phone = cleanPhoneInput(input)
  return phone.startsWith("+") ? isInternationalPhone(phone) : /^0\d{6,9}$/.test(phone)
}

/** International numbers as toApiPhone; a local number abroad is sent as typed (digits only), never with +963. */
export function toAbroadApiPhone(input: string): string {
  const phone = cleanPhoneInput(input)
  return phone.startsWith("+") ? toApiPhone(phone) : phone
}
