/**
 * @module normalize-ids
 * @feature shared
 * @purpose Every id reaches the app as a string (Swagger `Id`). Several Backend modules (catalog,
 *          grandmas, customers) send `id` / `*_id` as numbers, which breaks selects and comparisons.
 * @rules Only number values under `id` or `*_id` keys change; everything else is returned as sent.
 * @used-by api-client.ts
 */
export function normalizeIds<T>(value: T): T {
  if (Array.isArray(value)) return value.map(normalizeIds) as T
  if (value === null || typeof value !== "object" || Object.getPrototypeOf(value) !== Object.prototype) return value
  return Object.fromEntries(
    Object.entries(value).map(([key, entry]) => [
      key,
      typeof entry === "number" && (key === "id" || key.endsWith("_id")) ? String(entry) : normalizeIds(entry),
    ])
  ) as T
}
