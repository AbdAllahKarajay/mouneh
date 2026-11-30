/**
 * @module format/number
 * @feature shared
 * @purpose Display formatting for Backend amounts (fees). Display only — never computes prices.
 * @rules Latin digits, up to 2 decimals, no currency symbol until the platform currency setting
 *        is known (single platform currency, fixed before launch — concept §26).
 * @used-by order details (prices, fees, refunds), features showing amounts
 */
const amountFormatter = new Intl.NumberFormat("ar-u-nu-latn", {
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
})

export function formatAmount(value: number | null | undefined): string {
  return value === null || value === undefined || Number.isNaN(value) ? "—" : amountFormatter.format(value)
}
