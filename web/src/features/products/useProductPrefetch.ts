import { useCallback, useEffect, useRef, type PointerEvent } from "react"
import { useQueryClient, type QueryClient } from "@tanstack/react-query"
import { productOptions } from "./queries"
import { loadBoxDetail, loadProductDetail } from "./route-loaders"

const HOVER_DELAY = 160
const COOLDOWN = 2_000
const speculative = new WeakMap<QueryClient, { startedAt: number; pending: boolean }>()

export function allowsProductPrefetch(online: boolean, connection: unknown) {
  if (!online) return false
  if (typeof connection !== "object" || connection === null) return true
  if ("saveData" in connection && connection.saveData === true) return false
  if ("effectiveType" in connection && typeof connection.effectiveType === "string" && connection.effectiveType !== "4g") return false
  if ("downlink" in connection && typeof connection.downlink === "number" && connection.downlink < 1.5) return false
  return !("rtt" in connection && typeof connection.rtt === "number" && connection.rtt > 350)
}

export function useProductPrefetch(id: string, isBox?: boolean) {
  const client = useQueryClient()
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  const cancel = useCallback(() => clearTimeout(timer.current), [])
  useEffect(() => cancel, [cancel, id, isBox])

  function schedule() {
    cancel()
    timer.current = setTimeout(() => {
      const connection = "connection" in navigator ? navigator.connection : undefined
      if (!id || !allowsProductPrefetch(navigator.onLine, connection)) return

      const now = performance.now()
      const current = speculative.get(client)
      if (current && (current.pending || now - current.startedAt < COOLDOWN)) return

      const load = isBox ? loadBoxDetail : loadProductDetail
      const request = { startedAt: now, pending: true }
      speculative.set(client, request)
      void Promise.allSettled([load(), client.prefetchQuery(productOptions(id))]).then(() => {
        request.pending = false
      })
    }, HOVER_DELAY)
  }

  return {
    onPointerEnter: (event: PointerEvent<HTMLAnchorElement>) => {
      if (event.pointerType === "mouse") schedule()
    },
    onPointerLeave: cancel,
    onFocus: schedule,
    onBlur: cancel,
    onClick: cancel,
  }
}
