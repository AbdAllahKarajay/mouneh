/**
 * @module shared/lib/format
 * @purpose Arabic display of money, dates and delivery periods (Latin digits, Levantine month names as in Figma).
 * @rules Dates are plain "YYYY-MM-DD" strings (calendar days), never parsed as UTC instants.
 * @used-by features/cart, features/checkout
 */
import type { DeliveryPeriod } from "@/shared/types/api"

const LOCALE = "ar-SY-u-nu-latn"

export function formatMoney(value: number): string {
  return `${value.toLocaleString("en-US")} ل.س`
}

export function parseDay(day: string): Date {
  const [y, m, d] = day.split("-").map(Number)
  return new Date(y, m - 1, d)
}

function toDay(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0")
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

/** Today in Damascus, where the delivery calendar runs (the customer may be abroad). */
export function today(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Damascus" }).format(new Date())
}

export function addDays(day: string, days: number): string {
  const date = parseDay(day)
  date.setDate(date.getDate() + days)
  return toDay(date)
}

const part = (day: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(LOCALE, options).format(parseDay(day))

export const weekday = (day: string) => part(day, { weekday: "long" })
export const dayNumber = (day: string) => part(day, { day: "numeric" })
export const monthName = (day: string) => part(day, { month: "long" })

/** "الأحد 6 كانون الأول" */
export const formatDay = (day: string) => `${weekday(day)} ${dayNumber(day)} ${monthName(day)}`
/** "8 كانون الأول 2026" */
export const formatFullDate = (day: string) => `${dayNumber(day)} ${monthName(day)} ${day.slice(0, 4)}`

function clock(time: string): { text: string; suffix: string } {
  const [h, m] = time.split(":").map(Number)
  const hour = h % 12 === 0 ? 12 : h % 12
  return { text: m ? `${hour}:${String(m).padStart(2, "0")}` : String(hour), suffix: h < 12 ? "ص" : "م" }
}

/** "2 – 6 م" or "9 ص – 1 م" */
export function formatPeriod(period: DeliveryPeriod): string {
  const from = clock(period.start_time)
  const to = clock(period.end_time)
  return from.suffix === to.suffix
    ? `${from.text} – ${to.text} ${to.suffix}`
    : `${from.text} ${from.suffix} – ${to.text} ${to.suffix}`
}

export function formatTime(time: string): string {
  const { text, suffix } = clock(time)
  return `${text} ${suffix}`
}

/** "07/12/2026" */
export const formatNumericDay = (day: string) => day.split("-").reverse().join("/")

/** Calendar day (Damascus) of an ISO timestamp. */
export const dayOf = (timestamp: string) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Damascus" }).format(new Date(timestamp))

/** "3:30 م" (Damascus) of an ISO timestamp. */
export function timeOf(timestamp: string): string {
  return formatTime(
    new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Damascus", hour: "2-digit", minute: "2-digit" }).format(new Date(timestamp)),
  )
}
