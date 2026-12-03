import { isAxiosError } from "axios"
import { apiClient as http } from "@/shared/api/api-client"
import type { components, operations } from "@/shared/types/api/schema"

export type Schemas = components["schemas"]
type Operation = keyof operations
type Responses<O extends Operation> = operations[O]["responses"]
type Json<T> = T extends { "application/json": infer Body } ? Body : never
type Success<T> = T extends { content: infer Content }
  ? Content extends undefined ? void : Json<Content>
  : never
export type Result<O extends Operation> = Success<Responses<O>[Extract<keyof Responses<O>, 200 | 201 | 202 | 204>]>
export type Query<O extends Operation> = NonNullable<operations[O]["parameters"]["query"]>
export type Body<O extends Operation> = operations[O] extends { requestBody?: { content: infer Content } }
  ? Json<Content>
  : never

export async function request<O extends Operation>(
  method: "get" | "post" | "put" | "patch" | "delete",
  url: string,
  options: { authenticated?: boolean; params?: Query<O>; data?: Body<O>; signal?: AbortSignal } = {},
) {
  const response = await http.request<Result<O>>({ method, url, authenticated: false, ...options })
  return response.data
}

export function apiErrorMessage(error: unknown) {
  const response = isAxiosError<Schemas["ErrorResponse"]>(error) ? error.response : undefined
  const details = response?.data?.error?.details
  if (Array.isArray(details) && details.length) return details.map(({ message }) => message).join("، ")
  const message = response?.data?.error?.message
  if (message) return message

  switch (response?.status) {
    case 401: return "سجّل الدخول للمتابعة."
    case 403: return "ليس لديك صلاحية لهذا الإجراء."
    case 404: return "لم يتم العثور على البيانات المطلوبة."
    case 409: return "تعذّر تنفيذ الإجراء في الحالة الحالية."
    case 422: return "راجع البيانات المدخلة وحاول مرة أخرى."
    case 429: return "تكرّرت المحاولة. انتظر قليلاً ثم حاول مرة أخرى."
    default: return "تعذّر الاتصال أو تنفيذ الطلب. حاول مرة أخرى."
  }
}
