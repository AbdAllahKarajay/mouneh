/**
 * @types common
 * @feature shared
 * @purpose Primitive aliases used across API contracts.
 * @rules Aliases document intent only; values are always what the Backend sends.
 * @used-by all feature types
 */

/** Backend identifier. Kept as string so numeric and UUID ids both fit. */
export type ID = string

/** Calendar date `YYYY-MM-DD`. */
export type ISODate = string

/** Timestamp ISO-8601 with timezone, e.g. `2026-11-27T10:00:00Z`. */
export type ISODateTime = string

/**
 * Monetary amount as returned by the Backend (fees only — concept.md §16).
 * PENDING (Backend): number vs decimal string, currency handling. Never computed in the UI.
 */
export type MoneyAmount = number
