import { duesLabels as L } from "@/features/reports/labels"
import type { ReportRange } from "@/features/reports/types/grandma-dues.types"
import { parseDate } from "@/shared/lib/url/param-parsers"

const dateInDamascus = new Intl.DateTimeFormat("en", {
  timeZone: "Asia/Damascus",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
})

export function defaultReportRange(now = new Date()): ReportRange {
  const parts = Object.fromEntries(dateInDamascus.formatToParts(now).map(({ type, value }) => [type, value]))
  const month = `${parts.year}-${parts.month}`
  return { date_from: `${month}-01`, date_to: `${month}-${parts.day}` }
}

export function validateReportRange({ date_from, date_to }: ReportRange) {
  if (!parseDate(date_from)) return { date_from: L.invalidFrom }
  if (!parseDate(date_to)) return { date_to: L.invalidTo }
  if (date_from > date_to) return { date_to: L.reversedRange }
  return null
}
