/**
 * @module shared/realtime/socket
 * @purpose Opens an authenticated Socket.IO connection to /notifications or /orders (docs/api/REALTIME.md).
 * @rules - The handshake reads the current access token on every (re)connect, so a rotated token is used next time.
 *        - connect_error UNAUTHORIZED: refresh the token once (shared single-flight refresh), then reconnect.
 *          A second refusal in a row stops there (no refresh loop); REST polling keeps the data fresh.
 *        - "io server disconnect" (the access token expired): reconnect explicitly; a refusal then refreshes as above.
 *          Network drops are retried by Socket.IO itself.
 *        - close() removes every listener and disconnects (sign-out, leaving the page, switching user).
 * @used-by useNotificationsSocket, useOrderLive
 */
import { io, type Socket } from "socket.io-client"
import { API_ORIGIN, refreshSessionToken } from "@/shared/api"
import { useAuthStore } from "@/shared/auth/auth-store"

export type RealtimeNamespace = "/notifications" | "/orders"

export function openSocket(namespace: RealtimeNamespace): { socket: Socket; close: () => void } {
  let usedToken: string | null = null
  let closed = false
  let retried = false

  const socket = io(`${API_ORIGIN}${namespace}`, {
    path: "/socket.io",
    autoConnect: false,
    auth: (send) => {
      usedToken = useAuthStore.getState().accessToken
      send({ token: usedToken })
    },
  })

  const refreshAndReconnect = async () => {
    if (retried || closed) return
    retried = true
    const token = await refreshSessionToken(usedToken)
    if (token && !closed) socket.connect()
  }

  socket.on("connect", () => {
    retried = false
  })
  socket.on("connect_error", (error: Error & { data?: { code?: string } }) => {
    if (error.data?.code === "UNAUTHORIZED") void refreshAndReconnect()
  })
  socket.on("disconnect", (reason) => {
    if (reason === "io server disconnect" && !closed && useAuthStore.getState().accessToken) socket.connect()
  })

  socket.connect()
  return {
    socket,
    close: () => {
      closed = true
      socket.removeAllListeners()
      socket.disconnect()
    },
  }
}
