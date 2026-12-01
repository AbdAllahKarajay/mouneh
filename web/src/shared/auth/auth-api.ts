/**
 * @service authApi
 * @module shared/auth
 * @purpose Raw calls to the Swagger Auth endpoints (customer site).
 * @rules Shapes are exactly the Swagger request/response types. No UI logic here.
 *        Resend OTP = calling register / forgotPassword again (no dedicated endpoint, ف3).
 * @used-by auth-store (login/logout), features/auth (register, OTP, password reset)
 * @spec swagger Auth: /auth/register, /auth/register/verify-otp, /auth/login, /auth/logout,
 *       /auth/password/forgot, /auth/password/verify-otp, /auth/password/reset · GET /me
 */
import { apiRequest } from "@/shared/api"
import type {
  AuthResponse,
  LoginRequest,
  MyProfile,
  OtpSentResponse,
  OtpVerifyRequest,
  PhoneRequest,
  RegisterRequest,
  ResetPasswordRequest,
  ResetTokenResponse,
} from "@/shared/types/api"

export const authApi = {
  register: (body: RegisterRequest) =>
    apiRequest<OtpSentResponse>({ method: "POST", url: "/auth/register", data: body }),

  verifyRegistrationOtp: (body: OtpVerifyRequest) =>
    apiRequest<AuthResponse>({ method: "POST", url: "/auth/register/verify-otp", data: body }),

  login: (body: LoginRequest) =>
    apiRequest<AuthResponse>({ method: "POST", url: "/auth/login", data: body }),

  logout: (refreshToken: string) =>
    apiRequest<void>({ method: "POST", url: "/auth/logout", data: { refresh_token: refreshToken } }),

  forgotPassword: (body: PhoneRequest) =>
    apiRequest<OtpSentResponse>({ method: "POST", url: "/auth/password/forgot", data: body }),

  verifyPasswordOtp: (body: OtpVerifyRequest) =>
    apiRequest<ResetTokenResponse>({ method: "POST", url: "/auth/password/verify-otp", data: body }),

  resetPassword: (body: ResetPasswordRequest) =>
    apiRequest<void>({ method: "POST", url: "/auth/password/reset", data: body }),

  getMe: () => apiRequest<MyProfile>({ method: "GET", url: "/me" }),
}
