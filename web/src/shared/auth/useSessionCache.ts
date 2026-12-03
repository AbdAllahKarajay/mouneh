/**
 * @hook useSessionCache
 * @module shared/auth
 * @purpose Clears the whole query cache when the user changes: logout, expired session, or another account.
 * @rules One store subscription for the app, whatever the number of callers. It runs before React re-renders, so the new
 *        account's queries start from an empty cache. A token refresh keeps the same user and clears nothing.
 * @used-by RequireAuth, GuestOnly, HeaderActions (at least one is mounted on every page)
 */
import { useEffect } from "react"
import { useQueryClient, type QueryClient } from "@tanstack/react-query"
import { useAuthStore } from "./auth-store"

let client: QueryClient | null = null

useAuthStore.subscribe((state, previous) => {
  if (state.user?.id === previous.user?.id || !client) return
  void client.cancelQueries()
  client.clear()
})

export function useSessionCache() {
  const queryClient = useQueryClient()
  useEffect(() => {
    client = queryClient
  }, [queryClient])
}
