/**
 * @store useAuthStore
 * @module shared/auth
 * @purpose Holds the customer session (user + access/refresh tokens), persisted in localStorage.
 * @data Fed by AuthResponse from login, registration OTP verification and token refresh.
 * @rules - Registers itself as the api-client session adapter on import (configureSession).
 *        - startSession also hands the guest cart over to the account (س14, cart-store.adoptGuestCart).
 *        - Other tabs' changes (login, logout, rotated tokens) are picked up through the storage event.
 *        - endSession clears tokens only; the account's saved cart stays in the browser for next login.
 *        - When the server ends the session (refresh token rejected), a tab-scoped flag lets the login page say why
 *          (sessionExpired); a new session clears it. A normal logout does not set it.
 *        - Form drafts (shared/lib/form-draft): a new session drops those of anyone else (the guest's included). An
 *          expired session keeps them, so the same customer finds the checkout as left after logging in again.
 * @used-by useAuth, api-client (via adapter)
 * @spec swagger AuthResponse, POST /auth/refresh (ADR-008: access 15 min, refresh 30 days rotating)
 */
import { create } from "zustand"
import { persist } from "zustand/middleware"
import { configureSession } from "@/shared/api"
import type { AuthResponse, User } from "@/shared/types/api"
import { useCartStore } from "@/shared/cart/cart-store"
import { clearDrafts } from "@/shared/lib/form-draft"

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

const EXPIRED_KEY = "mouneh.auth.expired"

/** True after the server ended this tab's session, until the next login. */
export function sessionExpired(): boolean {
  try {
    return sessionStorage.getItem(EXPIRED_KEY) === "1"
  } catch {
    return false
  }
}

function clearSessionExpired() {
  try {
    sessionStorage.removeItem(EXPIRED_KEY)
  } catch {
    // Storage unavailable: nothing to clear.
  }
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      sessionKey: null,
      startSession: (auth) => {
        clearSessionExpired()
        clearDrafts(String(auth.user.id))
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
  onExpired: () => {
    try {
      sessionStorage.setItem(EXPIRED_KEY, "1")
    } catch {
      // Storage unavailable: the login page just shows no reason.
    }
    useAuthStore.getState().endSession()
  },
})

if (typeof window !== "undefined") {
  window.addEventListener("storage", (event) => {
    if (event.key !== "mouneh.auth") return
    const previousOwner = useAuthStore.getState().user?.id
    void Promise.resolve(useAuthStore.persist?.rehydrate()).then(() => {
      const owner = useAuthStore.getState().user?.id
      if (owner !== previousOwner) clearDrafts(owner === undefined ? undefined : String(owner))
    })
  })
}
