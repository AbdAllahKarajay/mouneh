/**
 * @module param-parsers
 * @feature shared
 * @purpose Validate raw URL search params. `undefined` = invalid, so the value is dropped.
 * @used-by useListParams specs, useUrlParam callers
 */
export const parseOneOf =
  <T extends string>(allowed: readonly T[]) =>
  (raw: string): T | undefined =>
    (allowed as readonly string[]).includes(raw) ? (raw as T) : undefined

export const parseBool = (raw: string): boolean | undefined =>
  raw === "true" ? true : raw === "false" ? false : undefined

/** IDs are integer keys sent as strings (Swagger conventions; the Backend answers 422 otherwise). */
export const parseId = (raw: string): string | undefined => (/^[1-9]\d{0,9}$/.test(raw) && Number(raw) <= 2147483647 ? raw : undefined)

export const parseText = (raw: string): string | undefined => raw.trim().slice(0, 100) || undefined

export function parseDate(raw: string): string | undefined {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(raw)) return undefined
  const date = new Date(`${raw}T00:00:00Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(raw) ? raw : undefined
}

export function parsePage(raw: string): number | undefined {
  const value = Number(raw)
  return /^\d{1,6}$/.test(raw) && value >= 1 ? value : undefined
}
