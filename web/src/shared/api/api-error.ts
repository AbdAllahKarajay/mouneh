/**
 * @module shared/api/api-error
 * @purpose Normalizes any failed request into one ApiError built from the Swagger ErrorResponse envelope.
 * @rules 422 → fieldErrors (from error.details[].field), 409 → business conflict, 429 → retryAfterSeconds.
 *        Network failures get code "NETWORK_ERROR" (status 0). Messages come from the backend (Arabic).
 * @used-by api-client, every feature service and form
 * @spec swagger ErrorResponse, ErrorDetail, TooManyRequests
 */
import { isAxiosError } from "axios"
import type { ErrorDetail, ErrorResponse } from "@/shared/types/api"

const FALLBACK_MESSAGE = "حدث خطأ غير متوقع. حاول مرة أخرى."
const NETWORK_MESSAGE = "تعذّر الاتصال بالخادم. تحقق من الإنترنت وحاول مرة أخرى."

export class ApiError extends Error {
  readonly status: number
  readonly code: string
  readonly details: ErrorDetail[]
  readonly requestId?: string
  readonly retryAfterSeconds?: number
  /** Raw response body, e.g. PriceChangedErrorResponse.preview for 409 PRICE_CHANGED. */
  readonly body?: unknown

  constructor(init: {
    status: number
    code: string
    message: string
    details?: ErrorDetail[]
    requestId?: string
    retryAfterSeconds?: number
    body?: unknown
  }) {
    super(init.message)
    this.name = "ApiError"
    this.status = init.status
    this.code = init.code
    this.details = init.details ?? []
    this.requestId = init.requestId
    this.retryAfterSeconds = init.retryAfterSeconds
    this.body = init.body
  }

  /** Field path → first message, for 422 validation errors. */
  get fieldErrors(): Record<string, string> {
    const out: Record<string, string> = {}
    for (const d of this.details) {
      if (d.field && !(d.field in out)) out[d.field] = d.message
    }
    return out
  }

  get isValidation() {
    return this.status === 422
  }

  get isConflict() {
    return this.status === 409
  }

  get isUnauthorized() {
    return this.status === 401
  }

  get isRateLimited() {
    return this.status === 429
  }
}

function isErrorResponse(body: unknown): body is ErrorResponse {
  return (
    typeof body === "object" &&
    body !== null &&
    "error" in body &&
    typeof (body as ErrorResponse).error?.code === "string"
  )
}

export function toApiError(err: unknown): ApiError {
  if (err instanceof ApiError) return err

  if (isAxiosError(err)) {
    const response = err.response
    if (!response) {
      return new ApiError({ status: 0, code: "NETWORK_ERROR", message: NETWORK_MESSAGE })
    }
    // Nest's named throttler sends "Retry-After-auth" instead of the Swagger "Retry-After".
    const retryHeader = response.headers?.["retry-after"] ?? response.headers?.["retry-after-auth"]
    const retryAfterSeconds = retryHeader ? Number(retryHeader) || undefined : undefined
    const body: unknown = response.data
    if (isErrorResponse(body)) {
      return new ApiError({
        status: response.status,
        code: body.error.code,
        message: body.error.message || FALLBACK_MESSAGE,
        details: body.error.details,
        requestId: body.error.request_id,
        retryAfterSeconds,
        body,
      })
    }
    return new ApiError({
      status: response.status,
      code: `HTTP_${response.status}`,
      message: FALLBACK_MESSAGE,
      retryAfterSeconds,
      body,
    })
  }

  return new ApiError({ status: 0, code: "UNKNOWN", message: FALLBACK_MESSAGE })
}
