/**
 * @module shared/api/env
 * @purpose Reads the API environment switches in one place.
 * @rules VITE_API_BASE_URL defaults to "/api/v1" (same path MSW intercepts).
 *        VITE_API_MOCKING: MSW runs in dev unless it is exactly "false".
 * @used-by api-client, main.tsx
 */
export const API_BASE_URL: string = import.meta.env.VITE_API_BASE_URL || "/api/v1"

export const API_MOCKING_ENABLED: boolean =
  import.meta.env.DEV && import.meta.env.VITE_API_MOCKING !== "false"
