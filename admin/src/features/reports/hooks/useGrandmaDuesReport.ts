import { useEffect, useState } from "react"

import { reportsApi } from "@/features/reports/api/reports.api"
import type { GrandmaDuesFilters } from "@/features/reports/types/grandma-dues.types"
import { defaultReportRange, validateReportRange } from "@/features/reports/validation/report-range"
import { useApiQuery } from "@/shared/hooks/useApiQuery"
import { DEFAULT_LIMIT, useListParams, type ListSpec } from "@/shared/hooks/useListParams"
import { QUERY_POLICY } from "@/shared/lib/query/query-config"
import { normalizeParams, queryKeys } from "@/shared/lib/query/query-keys"
import { parseId } from "@/shared/lib/url/param-parsers"

const spec: ListSpec<GrandmaDuesFilters> = {
  filters: {
    // Preserve invalid dates in shared links so we can show the validation error instead of querying a different period.
    date_from: { param: "date_from", parse: (value) => value },
    date_to: { param: "date_to", parse: (value) => value },
    grandma_id: { param: "grandma_id", parse: parseId },
  },
}

export function useGrandmaDuesReport() {
  const { query, updateFilters, setPage, correctPage, setLimit, resetFilters } = useListParams(spec)
  const [initialRange] = useState(() => defaultReportRange())
  const params = {
    ...query,
    date_from: query.date_from ?? initialRange.date_from,
    date_to: query.date_to ?? initialRange.date_to,
  }
  const rangeError = validateReportRange(params)
  // A report for a previous period must never remain visible under the new filters.
  const report = useApiQuery({
    queryKey: queryKeys.reports.grandmaDues(normalizeParams(params, { page: 1, limit: DEFAULT_LIMIT })),
    queryFn: (signal) => reportsApi.grandmaDues(params, signal),
    policy: QUERY_POLICY.list,
    enabled: rangeError === null,
  })

  const totalPages = report.data?.meta.total_pages
  useEffect(() => {
    if (totalPages === undefined) return
    const lastPage = Math.max(1, totalPages)
    if (query.page > lastPage) correctPage(lastPage)
  }, [correctPage, query.page, totalPages])

  return { ...report, params, initialRange, rangeError, updateFilters, setPage, setLimit, resetFilters }
}
