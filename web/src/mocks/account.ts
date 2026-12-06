import { http, HttpResponse, type PathParams } from "msw"
import type { Schemas } from "@/api/contract"
import { invalidCode, mockAccount, mockOtp, otpSent, phoneChanges } from "./auth"
import { addresses, cities, missing, mockError, nextId, paginate, timestamp, unauthorized, zones } from "./support"

export const notifications = new Map<string, Schemas["Notification"][]>()

function addressData(input: Schemas["AddressInput"], existing?: Schemas["Address"]): Schemas["Address"] {
  return { ...input, city: cities.find(({ id }) => id === input.city_id)?.name ?? "", id: existing?.id ?? nextId(), delivery_zone: zones.find(({ id }) => id === input.delivery_zone_id), created_at: existing?.created_at ?? timestamp(), updated_at: timestamp() }
}

function saveAddress(userId: string, address: Schemas["Address"]) {
  const saved = addresses.get(userId) ?? []
  const updated = saved.map((item) => item.id === address.id ? address : address.is_default ? { ...item, is_default: false } : item)
  if (!saved.some(({ id }) => id === address.id)) updated.push(address)
  addresses.set(userId, updated)
}

export const accountHandlers = [
  http.get<PathParams, never, Schemas["MyProfile"] | Schemas["ErrorResponse"]>("/api/v1/me", ({ request }) => {
    const account = mockAccount(request)
    return account ? HttpResponse.json<Schemas["MyProfile"]>(account.user) : unauthorized()
  }),
  http.patch<PathParams, Schemas["UpdateProfileRequest"]>("/api/v1/me", async ({ request }) => {
    const account = mockAccount(request)
    if (!account) return unauthorized()
    const { first_name, last_name } = await request.json()
    if (!first_name || !last_name) return mockError(422, "VALIDATION_ERROR", "أدخل الاسم الكامل.", "first_name")
    account.user = { ...account.user, first_name, last_name, updated_at: timestamp() }
    return HttpResponse.json<Schemas["User"]>(account.user)
  }),
  http.post<PathParams, Schemas["PhoneRequest"]>("/api/v1/me/phone/change-request", async ({ request }) => {
    const account = mockAccount(request)
    if (!account) return unauthorized()
    const { phone } = await request.json()
    phoneChanges.set(account.user.id, phone)
    return otpSent(phone)
  }),
  http.post<PathParams, Schemas["OtpVerifyRequest"]>("/api/v1/me/phone/verify-otp", async ({ request }) => {
    const account = mockAccount(request)
    if (!account) return unauthorized()
    const { phone, code } = await request.json()
    if (phoneChanges.get(account.user.id) !== phone || code !== mockOtp) return invalidCode()
    phoneChanges.delete(account.user.id)
    account.user = { ...account.user, phone, updated_at: timestamp() }
    return HttpResponse.json<Schemas["User"]>(account.user)
  }),
  http.put<PathParams, Schemas["ChangePasswordRequest"]>("/api/v1/me/password", async ({ request }) => {
    const account = mockAccount(request)
    if (!account) return unauthorized()
    const input = await request.json()
    if (account.password !== input.current_password || input.password.length < 8 || input.password !== input.confirm_password) {
      return mockError(422, "VALIDATION_ERROR", "بيانات تغيير كلمة المرور غير صالحة.", "password")
    }
    account.password = input.password
    return new HttpResponse(null, { status: 204 })
  }),
  http.get<PathParams, never, Schemas["Address"][] | Schemas["ErrorResponse"]>("/api/v1/me/addresses", ({ request }) => {
    const account = mockAccount(request)
    return account ? HttpResponse.json<Schemas["Address"][]>(addresses.get(account.user.id) ?? []) : unauthorized()
  }),
  http.post<PathParams, Schemas["AddressInput"]>("/api/v1/me/addresses", async ({ request }) => {
    const account = mockAccount(request)
    if (!account) return unauthorized()
    const count = addresses.get(account.user.id)?.length ?? 0
    if (count >= 5) return mockError(409, "ADDRESS_LIMIT_REACHED", "يمكن حفظ خمسة عناوين.")
    const input = await request.json()
    if (!cities.some(({ id }) => id === input.city_id)) return mockError(422, "CITY_NOT_FOUND", "المدينة غير متاحة.", "city_id")
    if (!zones.some(({ id }) => id === input.delivery_zone_id)) return mockError(422, "VALIDATION_ERROR", "اختر منطقة توصيل.", "delivery_zone_id")
    if (zones.find(({ id }) => id === input.delivery_zone_id)?.city_id !== input.city_id) return mockError(422, "ZONE_CITY_MISMATCH", "المنطقة لا تتبع المدينة المختارة.", "delivery_zone_id")
    const address = addressData(input)
    saveAddress(account.user.id, address)
    return HttpResponse.json(address, { status: 201 })
  }),
  http.get<{ addressId: string }>("/api/v1/me/addresses/:addressId", ({ request, params }) => {
    const account = mockAccount(request)
    if (!account) return unauthorized()
    const address = addresses.get(account.user.id)?.find(({ id }) => id === params.addressId)
    return address ? HttpResponse.json(address) : missing()
  }),
  http.put<{ addressId: string }, Schemas["AddressInput"]>("/api/v1/me/addresses/:addressId", async ({ request, params }) => {
    const account = mockAccount(request)
    if (!account) return unauthorized()
    const address = addresses.get(account.user.id)?.find(({ id }) => id === params.addressId)
    if (!address) return missing()
    const input = await request.json()
    if (!cities.some(({ id }) => id === input.city_id)) return mockError(422, "CITY_NOT_FOUND", "المدينة غير متاحة.", "city_id")
    if (!zones.some(({ id }) => id === input.delivery_zone_id)) return mockError(422, "VALIDATION_ERROR", "اختر منطقة توصيل.", "delivery_zone_id")
    if (zones.find(({ id }) => id === input.delivery_zone_id)?.city_id !== input.city_id) return mockError(422, "ZONE_CITY_MISMATCH", "المنطقة لا تتبع المدينة المختارة.", "delivery_zone_id")
    const updated = addressData(input, address)
    saveAddress(account.user.id, updated)
    return HttpResponse.json(updated)
  }),
  http.delete<{ addressId: string }>("/api/v1/me/addresses/:addressId", ({ request, params }) => {
    const account = mockAccount(request)
    if (!account) return unauthorized()
    const saved = addresses.get(account.user.id) ?? []
    if (!saved.some(({ id }) => id === params.addressId)) return missing()
    addresses.set(account.user.id, saved.filter(({ id }) => id !== params.addressId))
    return new HttpResponse(null, { status: 204 })
  }),
  http.get<PathParams, never, Schemas["NotificationPage"] | Schemas["ErrorResponse"]>("/api/v1/me/notifications", ({ request }) => {
    const account = mockAccount(request)
    if (!account) return unauthorized()
    const status = new URL(request.url).searchParams.get("status")
    const list = (notifications.get(account.user.id) ?? []).filter((item) => !status || status === item.status)
    return HttpResponse.json<Schemas["NotificationPage"]>(paginate(list, request.url))
  }),
  http.patch<{ notificationId: string }, Schemas["NotificationStatusUpdate"]>("/api/v1/me/notifications/:notificationId", async ({ request, params }) => {
    const account = mockAccount(request)
    if (!account) return unauthorized()
    const notification = notifications.get(account.user.id)?.find(({ id }) => id === params.notificationId)
    if (!notification) return missing()
    const input = await request.json()
    if (input.status !== "read") return mockError(422, "VALIDATION_ERROR", "حالة الإشعار غير صالحة.", "status")
    notification.status = input.status
    return HttpResponse.json(notification)
  }),
]
