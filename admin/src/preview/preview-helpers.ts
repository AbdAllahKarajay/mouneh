/**
 * @module preview-helpers
 * @feature preview
 * @purpose Short delay, so loading states are visible, and abort support for mocked endpoints.
 * @used-by src/preview/sources/*
 */
export function previewDelay<T>(value: T, signal?: AbortSignal, ms = 250): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = window.setTimeout(() => resolve(structuredClone(value)), ms)
    signal?.addEventListener("abort", () => {
      window.clearTimeout(timer)
      reject(new DOMException("Aborted", "AbortError"))
    })
  })
}
