/**
 * @module shared/auth/auth-redirect
 * @purpose Builds login/register URLs that carry the page to return to, and reads it back safely.
 * @rules Only same-site relative paths ("/…", not "//…") are accepted as return targets.
 * @used-by useAuth.requireLogin, features/auth pages (after login/registration)
 * @spec concept.md §3.8 (the visitor returns to the same page and continues)
 */
export const AUTH_PATHS = {
  login: "/login",
  register: "/register",
  forgotPassword: "/forgot-password",
} as const

export const RETURN_TO_PARAM = "redirect"

export function withReturnTo(path: string, returnTo: string): string {
  return `${path}?${RETURN_TO_PARAM}=${encodeURIComponent(returnTo)}`
}

export function readReturnTo(search: string, fallback = "/"): string {
  const value = new URLSearchParams(search).get(RETURN_TO_PARAM)
  if (!value || !/^\/(?![/\\])/.test(value) || /[\t\r\n]/.test(value)) return fallback
  return value
}
