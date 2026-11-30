/**
 * @module dev-preview-session
 * @feature app
 * @purpose DEV-ONLY preview session so the dashboard shell can be explored before the Backend
 *          exists (layout, sidebar per role, routes, permissions).
 * @rules - APPROVED EXCEPTION to the No Mock rule (Farah, 2026-11-28). Scope: the session only.
 *          It never creates domain data (orders, admins, ...): pages still call the real API
 *          and show their real empty / "service not connected" states.
 *        - Active only when BOTH: `import.meta.env.DEV` (npm run dev) AND
 *          VITE_DEV_PREVIEW_ROLE is set in .env.local. In production builds `import.meta.env.DEV`
 *          is the constant `false`, so this code is removed from the bundle.
 *        - Always visible to the user through DevPreviewBanner.
 * @used-by AuthProvider
 */
import type { AdminRoleType, AuthSession } from "@/shared/types/auth"

function parseRole(value: string | undefined): AdminRoleType | null {
  const role = value?.trim()
  return role === "super_admin" || role === "admin" ? role : null
}

export function getDevPreviewSession(): AuthSession | null {
  if (!import.meta.env.DEV) return null

  const role = parseRole(import.meta.env.VITE_DEV_PREVIEW_ROLE)
  if (!role) return null

  const permissions = (import.meta.env.VITE_DEV_PREVIEW_PERMISSIONS ?? "")
    .split(",")
    .map((key) => key.trim())
    .filter(Boolean)

  return {
    user: {
      id: "dev-preview",
      name: role === "super_admin" ? "معاينة — مدير النظام" : "معاينة — مدير",
      phone: "",
    },
    role,
    permissions,
  }
}
