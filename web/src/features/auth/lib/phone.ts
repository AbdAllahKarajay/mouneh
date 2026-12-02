/**
 * @module features/auth/lib/phone
 * @purpose Normalizes Syrian phone input to the format sent to the API: "+963" + national number without the leading 0.
 * @rules Decision ف2 (2026-12-01): Login accepts a free field (e.g. 0996887994); Sign up shows a fixed +963 prefix.
 *        Both send "+963XXXXXXXXX". Input that already starts with "+" is kept as typed (digits only).
 * @spec swagger PhoneNumber (6–20 chars, E.164 recommended) · docs/figma-auth-report.md ف2
 */
export const SYRIA_DIAL_CODE = "+963"

export function toApiPhone(input: string): string {
  const compact = input.replace(/[\s\-()]/g, "")
  if (!compact) return ""
  if (compact.startsWith("+")) return `+${compact.slice(1).replace(/\D/g, "")}`
  const digits = compact.replace(/\D/g, "")
  if (digits.startsWith("00963")) return `${SYRIA_DIAL_CODE}${digits.slice(5)}`
  if (digits.startsWith("963")) return `${SYRIA_DIAL_CODE}${digits.slice(3)}`
  return `${SYRIA_DIAL_CODE}${digits.replace(/^0+/, "")}`
}

/** Valid when the normalized number has 6–20 characters and 7+ digits after the dial code. */
export function isValidPhone(input: string): boolean {
  const phone = toApiPhone(input)
  return phone.length >= 6 && phone.length <= 20 && /^\+\d{8,19}$/.test(phone)
}
