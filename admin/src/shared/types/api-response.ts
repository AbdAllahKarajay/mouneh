/**
 * @types api-response
 * @feature shared
 * @purpose Shared request/response shapes for the Backend API.
 * @rules PROPOSED (IMPLEMENTATION_PLAN §15 Q8 open; docs/api-contracts/README.md).
 *        Until the format is agreed, apiRequest<T>() returns the body as-is and
 *        api-error.ts reads only `message`.
 * @used-by api-error.ts (future), feature API services
 */

/** Proposed error body for 4xx/5xx responses. */
export type ApiErrorBody = {
  message?: string
  /** Field-level validation errors, keyed by request field name. */
  errors?: Record<string, string[]>
}

/** Proposed success envelope, if the Backend wraps responses. Not assumed yet. */
export type ApiEnvelope<TData> = {
  data: TData
}

/** Mutations that only acknowledge success. */
export type ApiAck = {
  success: boolean
}
