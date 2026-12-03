/**
 * @module shared/api/env
 * @purpose Reads the API environment switches in one place.
 * @rules VITE_API_BASE_URL defaults to "/api/v1" (same path MSW intercepts).
 *        In dev, VITE_USE_MOCKS takes precedence when set; otherwise VITE_API_MOCKING controls MSW.
 * @used-by api-client, main.tsx
 */
export const API_MOCKING_ENABLED: boolean =
  import.meta.env.DEV && (import.meta.env.VITE_USE_MOCKS !== undefined
    ? import.meta.env.VITE_USE_MOCKS === "true"
    : import.meta.env.VITE_API_MOCKING !== "false")

export const API_BASE_URL: string = API_MOCKING_ENABLED
  ? "/api/v1"
  : import.meta.env.VITE_API_BASE_URL?.trim() || "/api/v1"
