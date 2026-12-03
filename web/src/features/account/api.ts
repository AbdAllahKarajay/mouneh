/**
 * @service accountApi
 * @feature account
 * @purpose Profile, phone and password endpoints. Addresses live in shared/address.
 * @used-by account dialogs, ProfilePage
 * @spec swagger /me, /me/phone/change-request, /me/phone/verify-otp, /me/password
 */
import { apiRequest } from "@/shared/api"
import { addressApi } from "@/shared/address/address-api"
export { listMyNotifications, updateMyNotification } from "@/shared/notifications/notifications"
import type {
  ChangePasswordRequest,
  MyProfile,
  OtpSentResponse,
  OtpVerifyRequest,
  PhoneRequest,
  UpdateProfileRequest,
  User,
} from "@/shared/types/api"

export const accountApi = {
  profile: (signal?: AbortSignal) => apiRequest<MyProfile>({ url: "/me", signal }),
  update: (body: UpdateProfileRequest) => apiRequest<User>({ method: "PATCH", url: "/me", data: body }),
  requestPhone: (body: PhoneRequest) =>
    apiRequest<OtpSentResponse>({ method: "POST", url: "/me/phone/change-request", data: body }),
  verifyPhone: (body: OtpVerifyRequest) =>
    apiRequest<User>({ method: "POST", url: "/me/phone/verify-otp", data: body }),
  changePassword: (body: ChangePasswordRequest) => apiRequest<void>({ method: "PUT", url: "/me/password", data: body }),
}

export const {
  profile: getMyProfile, update: updateMyProfile, requestPhone: requestPhoneChange,
  verifyPhone: verifyPhoneChange, changePassword: changeMyPassword,
} = accountApi

export const {
  list: listMyAddresses, add: createMyAddress, update: updateMyAddress, remove: deleteMyAddress, get: getMyAddress,
} = addressApi
