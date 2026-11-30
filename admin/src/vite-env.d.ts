/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Backend base URL, e.g. https://api.example.com. Empty until the Backend is available. */
  readonly VITE_API_BASE_URL?: string
  /**
   * DEV ONLY — preview session role: "super_admin" | "admin". Ignored outside `npm run dev`.
   * Approved exception to the No Mock rule (Farah, 2026-11-28).
   */
  readonly VITE_DEV_PREVIEW_ROLE?: string
  /** DEV ONLY — comma-separated permission keys for an "admin" preview session. */
  readonly VITE_DEV_PREVIEW_PERMISSIONS?: string
  /**
   * DEV ONLY, TEMPORARY — "true" serves the small local preview data (src/preview/) instead of
   * the Backend. Approved exception (Farah, 2026-11-28). Ignored outside `npm run dev`.
   */
  readonly VITE_PREVIEW_DATA?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
