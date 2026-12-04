/**
 * @module shared/api/env
 * @purpose Reads the API environment switches in one place.
 * @rules VITE_API_BASE_URL defaults to "/api/v1" (same path MSW intercepts).
 *        In dev, VITE_USE_MOCKS takes precedence when set; otherwise VITE_API_MOCKING controls MSW.
 *        Socket.IO (docs/api/REALTIME.md) connects to the origin of the API base URL, path /socket.io (outside /api/v1).
 *        It is off with MSW (sockets cannot be mocked there) and when VITE_REALTIME=false; the REST polling stays as a fallback.
 * @used-by api-client, main.tsx
 */
export const API_MOCKING_ENABLED: boolean =
  import.meta.env.DEV && (import.meta.env.VITE_USE_MOCKS !== undefined
    ? import.meta.env.VITE_USE_MOCKS === "true"
    : import.meta.env.VITE_API_MOCKING !== "false")

export const API_BASE_URL: string = API_MOCKING_ENABLED
  ? "/api/v1"
  : import.meta.env.VITE_API_BASE_URL?.trim() || "/api/v1"

/** Backend origin for Socket.IO, e.g. http://localhost:3000 (or this site's origin when the API is proxied). */
export const API_ORIGIN: string = new URL(API_BASE_URL, globalThis.location?.origin ?? "http://localhost").origin

export const REALTIME_ENABLED: boolean = !API_MOCKING_ENABLED && import.meta.env.VITE_REALTIME !== "false"
