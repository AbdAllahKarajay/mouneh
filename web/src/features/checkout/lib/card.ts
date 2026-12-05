/**
 * @module features/checkout/lib/card
 * @purpose Small helpers of the electronic payment card form: digits only, groups of 4, Luhn check, expiry in the past.
 * @rules Arabic-Indic and Persian digits are read as Latin digits. Nothing here leaves the browser.
 * @used-by schemas (cardSchema), CardDetails
 */

/** Latin digits only, at most `limit`. */
export function cardDigits(value: string, limit = 16) {
  return value
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - "٠".charCodeAt(0)))
    .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - "۰".charCodeAt(0)))
    .replace(/\D/g, "")
    .slice(0, limit)
}

/** "4111111111111111" → "4111 1111 1111 1111" */
export function formatCardNumber(value: string) {
  return cardDigits(value).match(/.{1,4}/g)?.join(" ") ?? ""
}

export function passesLuhn(digits: string) {
  let sum = 0
  for (let i = 0; i < digits.length; i++) {
    let digit = Number(digits[digits.length - 1 - i])
    if (i % 2 === 1) {
      digit *= 2
      if (digit > 9) digit -= 9
    }
    sum += digit
  }
  return digits.length > 0 && sum % 10 === 0
}

/** "MM/YY": the card works until the end of that month. */
export function expiryInPast(expiry: string, now = new Date()) {
  const [month, year] = expiry.split("/").map(Number)
  const fullYear = 2000 + year
  return fullYear < now.getFullYear() || (fullYear === now.getFullYear() && month < now.getMonth() + 1)
}
