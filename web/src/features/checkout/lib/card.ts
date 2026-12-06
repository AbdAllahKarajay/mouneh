/**
 * @module features/checkout/lib/card
 * @purpose Small helpers of the electronic payment card form: digits only, groups of 4.
 * @rules Arabic-Indic and Persian digits are read as Latin digits. Nothing here leaves the browser.
 * @used-by schemas (cardSchema), CardDetails, EventSteps (guests count: digits only)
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
