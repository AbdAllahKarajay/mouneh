/**
 * @context AuthReactContext
 * @feature shared
 * @purpose React context holding the authentication state exposed by useAuth().
 * @rules Provided only by app/providers/AuthProvider (real Backend session, never faked).
 * @used-by AuthProvider, useAuth
 */
import { createContext } from "react"

import type { ApiError } from "@/shared/lib/api/api-error"
import type { AuthSession, AuthStatus, AuthUser } from "@/shared/types/auth"

/** Swagger LoginRequest. */
export type LoginCredentials = {
  phone: string
  password: string
}

export type AuthContextValue = {
  status: AuthStatus
  session: AuthSession | null
  user: AuthUser | null
  isLoggedIn: boolean
  /** DEV ONLY: true when the session is the local preview session (not from the Backend). */
  isDevPreview: boolean
  /** Why the last session check failed (e.g. service not connected), if it did. */
  sessionError: ApiError | null
  login: (credentials: LoginCredentials) => Promise<void>
  logout: () => Promise<void>
  /** Redirects to the login page when not signed in. Returns whether the admin is signed in. */
  requireLogin: () => boolean
}

export const AuthReactContext = createContext<AuthContextValue | null>(null)
