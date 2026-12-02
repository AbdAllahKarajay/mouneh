/**
 * @module api-error
 * @feature shared
 * @purpose Single normalized error type for every API call (error normalization).
 * @rules - Features never inspect axios errors; they receive ApiError.
 *        - Backend body = Swagger `ErrorResponse` { error: { code, message, details[], request_id } }.
 *          `422` → kind "validation" with `fieldErrors` (details[].field → message);
 *          `409` → kind "conflict" (business rule / invalid transition) with the stable `code`.
 *        - `message` is user-facing Arabic (Backend message when present, otherwise a default
 *          from sharedLabels.apiErrors).
 * @uses shared/types/api (ErrorResponse)
 * @used-by api-client.ts, feature hooks, ConfirmDialog (via Error.message)
 */
import { isAxiosError, isCancel } from "axios"

import { sharedLabels } from "@/shared/labels"
import type { ApiSchema } from "@/shared/types/api"

type ErrorResponse = ApiSchema<"ErrorResponse">

export type ApiErrorKind =
  | "not_configured"
  | "not_ready"
  | "network"
  | "timeout"
  | "unauthorized"
  | "forbidden"
  | "not_found"
  | "validation"
  | "conflict"
  | "too_large"
  | "unsupported_type"
  | "server"
  | "unknown"

export class ApiError extends Error {
  readonly kind: ApiErrorKind
  readonly status?: number
  /** Stable machine-readable Backend code (ErrorResponse.error.code). */
  readonly code?: string
  /** Field-level messages from a 422 (`details[].field` → message). */
  readonly fieldErrors: Readonly<Record<string, string>>
  /** Correlation ID for support. */
  readonly requestId?: string

  constructor(
    kind: ApiErrorKind,
    options: {
      message?: string
      status?: number
      code?: string
      fieldErrors?: Record<string, string>
      requestId?: string
    } = {}
  ) {
    super(options.message ?? sharedLabels.apiErrors[kind])
    this.name = "ApiError"
    this.kind = kind
    this.status = options.status
    this.code = options.code
    this.fieldErrors = options.fieldErrors ?? {}
    this.requestId = options.requestId
  }
}

function kindFromStatus(status: number): ApiErrorKind {
  if (status === 401) return "unauthorized"
  if (status === 403) return "forbidden"
  if (status === 404) return "not_found"
  if (status === 409) return "conflict"
  if (status === 413) return "too_large"
  if (status === 415) return "unsupported_type"
  if (status === 400 || status === 422) return "validation"
  if (status >= 500) return "server"
  return "unknown"
}

function readErrorBody(body: unknown): ErrorResponse["error"] | undefined {
  if (!body || typeof body !== "object" || !("error" in body)) return undefined
  const error = (body as { error?: unknown }).error
  if (!error || typeof error !== "object") return undefined
  return error as ErrorResponse["error"]
}

function toFieldErrors(details: ErrorResponse["error"]["details"]): Record<string, string> {
  const result: Record<string, string> = {}
  for (const detail of details ?? []) {
    if (detail.field && !(detail.field in result)) result[detail.field] = detail.message
  }
  return result
}

export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error

  // An aborted request is never shown to the user.
  if (isCancel(error)) return new ApiError("unknown")

  if (isAxiosError(error)) {
    if (error.code === "ECONNABORTED" || error.code === "ETIMEDOUT") {
      return new ApiError("timeout")
    }
    if (!error.response) {
      return new ApiError("network")
    }
    const { status, data } = error.response
    const body = readErrorBody(data)
    return new ApiError(kindFromStatus(status), {
      status,
      code: body?.code,
      message: body?.message?.trim() || undefined,
      fieldErrors: toFieldErrors(body?.details),
      requestId: body?.request_id,
    })
  }

  return new ApiError("unknown")
}
