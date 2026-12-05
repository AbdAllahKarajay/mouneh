/**
 * @hook useNotificationsSocket
 * @module shared/realtime
 * @purpose Live notifications: on connect and on every `notifications.changed`, the list and the unread count refetch,
 *          so the bell updates (and rings) the moment the backend writes a notification.
 * @rules Customers only (the backend answers 403 to admins on /me/notifications). One connection per signed-in
 *        customer, closed on sign-out or user change. The event has no payload; several changes may come as one.
 * @used-by HeaderActions (mounted on every page)
 * @spec docs/api/REALTIME.md «Account notifications»
 */
import { useEffect } from "react"
import { useQueryClient } from "@tanstack/react-query"
import { REALTIME_ENABLED } from "@/shared/api"
import { refreshNotifications } from "@/shared/notifications/refresh-notifications"
import { useAuthStore } from "@/shared/auth/auth-store"
import { openSocket } from "./socket"

export function useNotificationsSocket() {
  const userId = useAuthStore((s) => s.user?.id)
  const isCustomer = useAuthStore((s) => s.user?.role === "customer")
  const client = useQueryClient()

  useEffect(() => {
    if (!REALTIME_ENABLED || userId === undefined || !isCustomer) return
    const refresh = () => void refreshNotifications(client, userId)
    const { socket, close } = openSocket("/notifications")
    socket.on("connect", refresh)
    socket.on("notifications.changed", refresh)
    return close
  }, [client, userId, isCustomer])
}
