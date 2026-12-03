/**
 * @module features/checkout/lib/checkout-errors
 * @purpose Maps a failed preview / order to what the customer sees: a Figma popup (zone, date) or one Arabic message.
 * @rules Looks at details[].code first, then error.code. Never shows a non-Arabic backend text.
 * @used-by useCheckout
 * @spec swagger OrderValidationError, 409 OUT_OF_STOCK / ADDRESS_LIMIT_REACHED
 */
import { queryKeys, toApiError } from "@/shared/api"
import { CHECKOUT_LABELS } from "../labels"

const E = CHECKOUT_LABELS.errors

export type CheckoutProblem =
  | { kind: "zone"; giftZone: boolean }
  | { kind: "date"; beforeLead: boolean }
  | { kind: "message"; text: string }

const DATE_CODES = ["DATE_BEFORE_LEAD_TIME", "SLOT_NOT_AVAILABLE", "SCHEDULING_NOT_ALLOWED", "SCHEDULING_INCOMPLETE"]

export function checkoutErrorMessage(err: unknown): string {
  const e = toApiError(err)
  if (e.isRateLimited) return E.rateLimited
  for (const code of [...e.details.map((d) => d.code), e.code]) {
    if (code in E) return E[code as keyof typeof E]
  }
  // A refused product id (e.g. a mock product of Part A's pages) has no business code.
  if (e.isValidation && e.details.some((d) => /product_id/.test(d.field ?? ""))) return E.PRODUCT_NOT_AVAILABLE
  const arabic = [...e.details.map((d) => d.message), e.message].find((m) => /[؀-ۿ]/.test(m ?? ""))
  return arabic ?? (e.isValidation ? E.invalid : E.generic)
}

/** Cached reference data that a refusal proves out of date. */
export function staleReferences(err: unknown): (readonly unknown[])[] {
  const e = toApiError(err)
  const codes = [e.code, ...e.details.map((d) => d.code)]
  const has = (...wanted: string[]) => wanted.some((code) => codes.includes(code))
  return [
    ...(has("ZONE_NOT_SERVED") ? [queryKeys.zones] : []),
    ...(has("COUNTRY_NOT_SUPPORTED") ? [queryKeys.countries] : []),
    ...(has("PAYMENT_METHOD_INACTIVE") ? [queryKeys.paymentMethods] : []),
    ...(has(...DATE_CODES) ? [["checkout", "availability"]] : []),
  ]
}

export function toCheckoutProblem(err: unknown): CheckoutProblem {
  const e = toApiError(err)
  const zone = e.details.find((d) => d.code === "ZONE_NOT_SERVED")
  if (zone) return { kind: "zone", giftZone: (zone.field ?? "").startsWith("gift") }
  const date = e.details.find((d) => DATE_CODES.includes(d.code))
  if (date) return { kind: "date", beforeLead: date.code === "DATE_BEFORE_LEAD_TIME" }
  return { kind: "message", text: checkoutErrorMessage(e) }
}
