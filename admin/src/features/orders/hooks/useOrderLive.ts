/**
 * @hook useOrderLive
 * @feature orders
 * @purpose Follows the open order live (socket /orders, docs/api/REALTIME.md): another admin's action or a
 *          background job shows up at once, with the status badge pop and the new timeline row flash.
 * @rules - Subscribes with order.subscribe after every (re)connect, then refetches over REST whatever the reply
 *          (ok, NOT_FOUND or a 5 s timeout), so changes made while disconnected are recovered.
 *        - order.status.updated for this order → refetch the details (with the timeline), the lists and the home.
 *        - The page never depends on the socket: without it, REST works as before. Closed when leaving the order.
 * @uses openSocket, queryKeys
 * @used-by OrderDetailsPage
 */
import { useQueryClient } from "@tanstack/react-query"
import { useEffect } from "react"

import { queryKeys } from "@/shared/lib/query/query-keys"
import { openSocket } from "@/shared/lib/realtime/socket"

export function useOrderLive(orderId: string | undefined) {
  const client = useQueryClient()

  useEffect(() => {
    if (orderId === undefined) return
    const connection = openSocket("/orders")
    if (!connection) return
    const { socket, close } = connection
    const refresh = () => {
      void client.invalidateQueries({ queryKey: queryKeys.orders.detail(orderId) })
      void client.invalidateQueries({ queryKey: queryKeys.orders.lists() })
      void client.invalidateQueries({ queryKey: queryKeys.dashboard() })
    }
    socket.on("connect", () => {
      socket.timeout(5000).emit("order.subscribe", { order_id: orderId }, () => {
        if (socket.connected) refresh()
      })
    })
    socket.on("order.status.updated", (event: { order_id: string }) => {
      if (event.order_id === orderId) refresh()
    })
    return close
  }, [client, orderId])
}
