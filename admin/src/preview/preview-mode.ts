/**
 * @module preview-mode
 * @feature preview (TEMPORARY)
 * @purpose Single switch for the local UI preview data.
 * @rules - TEMPORARY exception to the No Mock rule (Farah, 2026-11-28) — for local UI preview only.
 *        - Enabled ONLY when both: `npm run dev` (import.meta.env.DEV) AND VITE_PREVIEW_DATA=true
 *          in .env.local. In production builds it is the constant `false`, so preview data is
 *          removed from the bundle.
 *        - TODO: Replace with real API integration — delete src/preview/ and the preview branch
 *          in each feature API service once the Backend is available.
 * @used-by feature API services, DevPreviewBanner
 */
export const PREVIEW_DATA_ENABLED: boolean =
  import.meta.env.DEV && import.meta.env.VITE_PREVIEW_DATA === "true"
