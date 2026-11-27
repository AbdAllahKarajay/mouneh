/**
 * @module format/date
 * @feature shared
 * @purpose Arabic display formatting for Backend dates (display only, no date math).
 * @rules Arabic month names with Latin digits (`ar-u-nu-latn`) for readability in tables.
 *        Missing / invalid values render as "—". Requires no date library.
 * @used-by orders table and details, other features
 */
const EMPTY = "—"

const dateFormatter = new Intl.DateTimeFormat("ar-u-nu-latn", {
  year: "numeric",
  month: "short",
  day: "numeric",
})

const dateTimeFormatter = new Intl.DateTimeFormat("ar-u-nu-latn", {
  year: "numeric",
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
})

/** `YYYY-MM-DD` is parsed as a local calendar date (not UTC) to avoid day shifts. */
function parse(value: string): Date | null {
  const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  const date = dateOnly
    ? new Date(Number(dateOnly[1]), Number(dateOnly[2]) - 1, Number(dateOnly[3]))
    : new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
}

export function formatDate(value: string | null | undefined): string {
  if (!value) return EMPTY
  const date = parse(value)
  return date ? dateFormatter.format(date) : EMPTY
}

export function formatDateTime(value: string | null | undefined): string {
  if (!value) return EMPTY
  const date = parse(value)
  return date ? dateTimeFormatter.format(date) : EMPTY
}

export function displayValue(value: string | number | null | undefined): string {
  return value === null || value === undefined || value === "" ? EMPTY : String(value)
}
