/**
 * @hook useAuth
 * @feature shared
 * @purpose Agreed auth interface (Contract 3): user, isLoggedIn, requireLogin(), logout(),
 *          plus status, session, login() and sessionError.
 * @data Reads AuthReactContext provided by app/providers/AuthProvider.
 * @rules No UI logic. Must be used inside AuthProvider.
 * @used-by LoginPage, NavUser, RequireAuth, Part A features
 */
import { useContext } from "react"

import { AuthReactContext } from "@/shared/lib/auth/auth-context"

export function useAuth() {
  const context = useContext(AuthReactContext)
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider")
  }
  return context
}
