/**
 * @module preview-helpers
 * @feature preview (TEMPORARY)
 * @purpose Small helpers for the preview sources: short delay (so loading states are visible),
 *          server-like pagination, copies, and a clear "not available in preview" error.
 * @rules TODO: Replace with real API integration (delete with src/preview/).
 * @used-by src/preview/sources/*
 */
import { ApiError } from "@/shared/lib/api/api-error"
import type { PaginatedResponse } from "@/shared/types/pagination"

export const PREVIEW_UNAVAILABLE_MESSAGE =
  "هذه العملية غير متاحة في وضع المعاينة — ستعمل بعد ربط الخادم الحقيقي."

/** Mutations outside the preview scope fail clearly instead of pretending to succeed. */
export function previewUnavailable(): Promise<never> {
  return Promise.reject(new ApiError("not_configured", { message: PREVIEW_UNAVAILABLE_MESSAGE }))
}

export function previewDelay<T>(value: T, signal?: AbortSignal, ms = 250): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = window.setTimeout(() => resolve(structuredClone(value)), ms)
    signal?.addEventListener("abort", () => {
      window.clearTimeout(timer)
      reject(new DOMException("Aborted", "AbortError"))
    })
  })
}

export function paginate<T>(items: readonly T[], page: number, limit: number): PaginatedResponse<T> {
  const start = (Math.max(1, page) - 1) * limit
  const total = items.length
  return {
    data: items.slice(start, start + limit),
    meta: { page, limit, total, total_pages: Math.max(1, Math.ceil(total / limit)) },
  }
}

export function matchesText(values: readonly (string | null | undefined)[], search: string | undefined) {
  if (!search) return true
  const needle = search.trim().toLowerCase()
  return values.some((value) => value?.toLowerCase().includes(needle))
}
