/**
 * @hook useActivityLog
 * @feature admins/activity-log
 * @purpose Activity log list: admin, date range, page and limit in the URL + its request, with
 *          admin names loaded in parallel (the log returns only user_id — §12 Q21).
 * @data activityLogApi.list (GET /super-admin/activity-logs), useAdminOptions.
 * @rules Always refetched on open (staleTime 0). No UI logic.
 * @uses useListParams, useListQuery, queryKeys
 * @used-by ActivityLogPage
 */
import { activityLogApi } from "@/features/admins/activity-log/activity-log"
import { useAdminOptions } from "@/features/admins/hooks/useAdmins"
import { DEFAULT_LIMIT, useListParams, type ListSpec } from "@/shared/hooks/useListParams"
import { useListQuery } from "@/shared/hooks/useListQuery"
import { QUERY_POLICY } from "@/shared/lib/query/query-config"
import { queryKeys } from "@/shared/lib/query/query-keys"
import { parseDate, parseId } from "@/shared/lib/url/param-parsers"

type Filters = { user_id?: string; date_from?: string; date_to?: string }
const SPEC: ListSpec<Filters> = {
  filters: {
    user_id: { param: "admin", parse: parseId },
    date_from: { param: "from", parse: parseDate },
    date_to: { param: "to", parse: parseDate },
  },
}
const DEFAULTS = { page: 1, limit: DEFAULT_LIMIT }

export function useActivityLog() {
  const url = useListParams(SPEC)
  const admins = useAdminOptions()
  const list = useListQuery({
    params: url.query,
    defaults: DEFAULTS,
    key: queryKeys.activityLog,
    fetchPage: activityLogApi.list,
    policy: QUERY_POLICY.activityLog,
    correctPage: url.correctPage,
  })
  return { ...url, list, admins }
}
