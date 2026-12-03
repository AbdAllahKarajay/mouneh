import type { GrandmaDuesQuery, GrandmaDuesReport } from "@/features/reports/types/grandma-dues.types"
import { apiRequest } from "@/shared/lib/api/api-client"

export const reportsApi = {
  grandmaDues: (params: GrandmaDuesQuery, signal?: AbortSignal) =>
    apiRequest<GrandmaDuesReport>({ method: "GET", url: "/admin/reports/grandma-dues", params, signal }),
}
