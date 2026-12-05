import type { QueryClient } from "@tanstack/react-query"
import { queryKeys } from "@/shared/api/query-keys"
import { useAuthStore } from "@/shared/auth/auth-store"
import { createRefreshBatch } from "@/shared/lib/refresh-batch"

type RefreshScope = "all" | "unread"

const batches = new WeakMap<QueryClient, {
  userId: string
  batch: ReturnType<typeof createRefreshBatch<RefreshScope>>
}>()

/** HTTP mutations and socket events share one refresh window for the signed-in customer. */
export function refreshNotifications(
  client: QueryClient, userId: string | undefined, scope: RefreshScope = "all",
) {
  if (userId === undefined || useAuthStore.getState().user?.id !== userId) return Promise.resolve()
  let entry = batches.get(client)
  if (entry?.userId !== userId) {
    entry?.batch.cancel()
    const batch = createRefreshBatch<RefreshScope>(async (kind) => {
      if (useAuthStore.getState().user?.id !== userId) return
      await client.invalidateQueries({ queryKey: queryKeys.notifications[kind](userId) })
    }, (previous, next) => previous === "all" ? previous : next)
    entry = { userId, batch }
    batches.set(client, entry)
  }
  return entry.batch.enqueue(scope)
}
