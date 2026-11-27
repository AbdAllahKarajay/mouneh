/**
 * @module api-error
 * @feature shared
 * @purpose Single normalized error type for every API call (error normalization).
 * @rules - Features never inspect axios errors; they receive ApiError.
 *        - `message` is a user-facing Arabic text (Backend message when it provides one,
 *          otherwise a default from sharedLabels.apiErrors).
 *        - The Backend error body format is not agreed yet (IMPLEMENTATION_PLAN §15 Q8);
 *          `extractBackendMessage` is the single place to adapt it.
 * @used-by api-client.ts, feature hooks, ConfirmDialog (via Error.message)
 */
import { isAxiosError } from "axios"

import { sharedLabels } from "@/shared/labels"

export type ApiErrorKind =
  | "not_configured"
  | "network"
  | "timeout"
  | "unauthorized"
  | "forbidden"
  | "not_found"
  | "validation"
  | "conflict"
  | "server"
  | "unknown"

export class ApiError extends Error {
  readonly kind: ApiErrorKind
  readonly status?: number
  /** Raw Backend error body, kept for field-level validation once its format is agreed. */
  readonly details?: unknown

  constructor(kind: ApiErrorKind, options: { message?: string; status?: number; details?: unknown } = {}) {
    super(options.message ?? sharedLabels.apiErrors[kind])
    this.name = "ApiError"
    this.kind = kind
    this.status = options.status
    this.details = options.details
  }
}

function kindFromStatus(status: number): ApiErrorKind {
  if (status === 401) return "unauthorized"
  if (status === 403) return "forbidden"
  if (status === 404) return "not_found"
  if (status === 409) return "conflict"
  if (status === 400 || status === 422) return "validation"
  if (status >= 500) return "server"
  return "unknown"
}

/** Reads a human message from the Backend body if present. Adapt here once Q8 is agreed. */
function extractBackendMessage(body: unknown): string | undefined {
  if (body && typeof body === "object" && "message" in body) {
    const message = (body as { message?: unknown }).message
    if (typeof message === "string" && message.trim()) return message
  }
  return undefined
}

export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error

  if (isAxiosError(error)) {
    if (error.code === "ECONNABORTED" || error.code === "ETIMEDOUT") {
      return new ApiError("timeout")
    }
    if (!error.response) {
      return new ApiError("network")
    }
    const { status, data } = error.response
    return new ApiError(kindFromStatus(status), {
      status,
      details: data,
      message: extractBackendMessage(data),
    })
  }

  return new ApiError("unknown")
}
