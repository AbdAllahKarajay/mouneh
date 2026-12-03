/**
 * @service notificationsApi · @hook useNotifications, useUnreadCount, useMarkRead
 * @module shared/notifications
 * @purpose My in-app notifications, shared by the notifications page and the header bell.
 * @rules useUnreadCount = meta.total of status=unread (limit 1), refreshed every minute while logged in.
 *        The API marks one notification at a time, so "mark all" sends one PATCH per id.
 * @used-by NotificationsPage, HeaderActions
 * @spec swagger GET /me/notifications, PATCH /me/notifications/{id}
 */
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { request, type Body, type Query } from "@/api/contract"
import { QUERY_POLICY, queryKeys } from "@/shared/api"
import { useAuthStore } from "@/shared/auth/auth-store"
import type { Id } from "@/shared/types/api"

export function listMyNotifications(params?: Query<"listMyNotifications">, signal?: AbortSignal) {
  return request<"listMyNotifications">("get", "/me/notifications", { params, signal, authenticated: true })
}

export function updateMyNotification(id: Id, data: Body<"updateMyNotification">) {
  return request<"updateMyNotification">("patch", `/me/notifications/${encodeURIComponent(id)}`, { data, authenticated: true })
}

function useKey() {
  const userId = useAuthStore((s) => s.user?.id)
  return { userId, loggedIn: userId !== undefined }
}

export function useNotifications(page: number, limit: number, unreadOnly: boolean) {
  const { userId } = useKey()
  const status = unreadOnly ? "unread" : undefined
  return useQuery({
    ...QUERY_POLICY.live,
    queryKey: queryKeys.notifications.list(userId, { status, page, limit }),
    queryFn: ({ signal }) => listMyNotifications({ page, limit, status }, signal),
    placeholderData: keepPreviousData,
  })
}

export function useUnreadCount(): number {
  const { userId, loggedIn } = useKey()
  const query = useQuery({
    ...QUERY_POLICY.unread,
    queryKey: queryKeys.notifications.unread(userId),
    queryFn: ({ signal }) => listMyNotifications({ page: 1, limit: 1, status: "unread" }, signal).then((page) => page.meta.total),
    enabled: loggedIn,
    refetchInterval: 60_000, // paused while the tab is hidden (refetchIntervalInBackground is off)
  })
  return loggedIn ? (query.data ?? 0) : 0
}

export function useMarkRead() {
  const client = useQueryClient()
  const { userId } = useKey()
  return useMutation({
    mutationFn: (ids: Id[]) => Promise.all(ids.map((id) => updateMyNotification(id, { status: "read" }))),
    onSettled: () => client.invalidateQueries({ queryKey: queryKeys.notifications.all(userId) }),
  })
}
