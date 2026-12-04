/**
 * @module shared/lib/realtime/socket
 * @feature shared
 * @purpose Opens an authenticated Socket.IO connection to a backend namespace (docs/api/REALTIME.md).
 * @rules - Origin = origin of VITE_API_BASE_URL; transport path /socket.io (outside /api/v1).
 *        - Off when the API is not configured or there is no access token (e.g. the dev preview session):
 *          `openSocket` returns null and REST stays the only source.
 *        - The handshake reads the current access token on every (re)connect.
 *        - connect_error UNAUTHORIZED: reuse a token another request already rotated, otherwise refresh once
 *          (shared refreshSession), then reconnect. A second refusal in a row stops (no loop).
 *        - "io server disconnect" (the access token expired): reconnect explicitly. Network drops: Socket.IO retries.
 *        - close() removes every listener and disconnects.
 * @used-by useOrderLive
 */
import { io, type Socket } from "socket.io-client"

import { refreshSession } from "@/shared/lib/api/api-client"
import { apiConfig, isApiConfigured } from "@/shared/lib/api/api-config"
import { tokenStore } from "@/shared/lib/api/token-store"

export function openSocket(namespace: "/orders"): { socket: Socket; close: () => void } | null {
  if (!isApiConfigured || !tokenStore.getAccessToken()) return null
  const origin = new URL(apiConfig.baseUrl, window.location.origin).origin

  let usedToken: string | null = null
  let closed = false
  let retried = false

  const socket = io(`${origin}${namespace}`, {
    path: "/socket.io",
    autoConnect: false,
    auth: (send) => {
      usedToken = tokenStore.getAccessToken()
      send({ token: usedToken })
    },
  })

  const refreshAndReconnect = async () => {
    if (retried || closed) return
    retried = true
    const current = tokenStore.getAccessToken()
    if (!current || current === usedToken) {
      try {
        await refreshSession()
      } catch {
        return
      }
    }
    if (!closed) socket.connect()
  }

  socket.on("connect", () => {
    retried = false
  })
  socket.on("connect_error", (error: Error & { data?: { code?: string } }) => {
    if (error.data?.code === "UNAUTHORIZED") void refreshAndReconnect()
  })
  socket.on("disconnect", (reason) => {
    if (reason === "io server disconnect" && !closed && tokenStore.getRefreshToken()) socket.connect()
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
