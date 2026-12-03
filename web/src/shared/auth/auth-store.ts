/**
 * @store useAuthStore
 * @module shared/auth
 * @purpose Holds the customer session (user + access/refresh tokens), persisted in localStorage.
 * @data Fed by AuthResponse from login, registration OTP verification and token refresh.
 * @rules - Registers itself as the api-client session adapter on import (configureSession).
 *        - startSession also hands the guest cart over to the account (س14, cart-store.adoptGuestCart).
 *        - Other tabs' changes (login, logout, rotated tokens) are picked up through the storage event.
 *        - endSession clears tokens only; the account's saved cart stays in the browser for next login.
 * @used-by useAuth, api-client (via adapter)
 * @spec swagger AuthResponse, POST /auth/refresh (ADR-008: access 15 min, refresh 30 days rotating)
 */
import { create } from "zustand"
import { persist } from "zustand/middleware"
import { configureSession } from "@/shared/api"
import type { AuthResponse, User } from "@/shared/types/api"
import { useCartStore } from "@/shared/cart/cart-store"

type AuthState = {
  user: User | null
  accessToken: string | null
  refreshToken: string | null
  sessionKey: string | null
  startSession: (auth: AuthResponse) => void
  updateTokens: (auth: AuthResponse) => void
  /** After the customer edits their profile or phone. */
  setUser: (user: User) => void
  endSession: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      sessionKey: null,
      startSession: (auth) => {
        set({ user: auth.user, accessToken: auth.access_token, refreshToken: auth.refresh_token, sessionKey: crypto.randomUUID() })
        useCartStore.getState().adoptGuestCart(String(auth.user.id))
      },
      updateTokens: (auth) =>
        set({ user: auth.user, accessToken: auth.access_token, refreshToken: auth.refresh_token }),
      setUser: (user) => set({ user }),
      endSession: () => set({ user: null, accessToken: null, refreshToken: null, sessionKey: null }),
    }),
    { name: "mouneh.auth" },
  ),
)

configureSession({
  getSessionKey: () => {
    const { sessionKey, user } = useAuthStore.getState()
    return sessionKey ?? (user ? String(user.id) : null)
  },
  getAccessToken: () => useAuthStore.getState().accessToken,
  getRefreshToken: () => useAuthStore.getState().refreshToken,
  syncFromStorage: () => useAuthStore.persist?.rehydrate(),
  onRefreshed: (auth) => useAuthStore.getState().updateTokens(auth),
  onExpired: () => useAuthStore.getState().endSession(),
})

if (typeof window !== "undefined") {
  window.addEventListener("storage", (event) => {
    if (event.key === "mouneh.auth") void useAuthStore.persist?.rehydrate()
  })
}
