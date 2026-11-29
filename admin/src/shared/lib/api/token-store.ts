/**
 * @module tokenStore
 * @feature shared
 * @purpose Holds the admin session tokens for the api-client (Swagger ADR-008).
 * @rules - Access token (JWT, 15 min): memory only.
 *        - Refresh token (30 days, rotates on every refresh): localStorage (Farah, 2026-11-29, Q19)
 *          so the session survives reloads. Every storage access is guarded (private mode,
 *          blocked storage) and the app keeps working without it.
 *        - Only api-client.ts uses this module. Features and components never read tokens.
 * @used-by api-client.ts
 */
const REFRESH_TOKEN_KEY = "mouneh.admin.refresh_token"

let accessToken: string | null = null

function readStorage(): string | null {
  try {
    return window.localStorage.getItem(REFRESH_TOKEN_KEY)
  } catch {
    return null
  }
}

function writeStorage(value: string | null) {
  try {
    if (value) window.localStorage.setItem(REFRESH_TOKEN_KEY, value)
    else window.localStorage.removeItem(REFRESH_TOKEN_KEY)
  } catch {
    // Storage unavailable: the session simply does not survive a reload.
  }
}

let refreshToken: string | null = readStorage()

export const tokenStore = {
  getAccessToken: () => accessToken,
  getRefreshToken: () => refreshToken,
  setTokens(tokens: { access_token: string; refresh_token: string }) {
    accessToken = tokens.access_token
    refreshToken = tokens.refresh_token
    writeStorage(tokens.refresh_token)
  },
  clear() {
    accessToken = null
    refreshToken = null
    writeStorage(null)
  },
}
