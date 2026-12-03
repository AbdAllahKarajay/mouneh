import type { Grandma, GrandmaInput, GrandmaStatus, GrandmasQuery } from "@/features/grandmas/types/grandma.types"
import { apiRequest } from "@/shared/lib/api/api-client"
import type { ApiSchema } from "@/shared/types/api"

const collection = "/admin/grandmas"
const resource = (id: string) => `${collection}/${encodeURIComponent(id)}`

export const grandmasApi = {
  list: (params: GrandmasQuery, signal?: AbortSignal) =>
    apiRequest<ApiSchema<"GrandmaAdminPage">>({ method: "GET", url: collection, params, signal }),

  get: (id: string, signal?: AbortSignal) =>
    apiRequest<Grandma>({ method: "GET", url: resource(id), signal }),

  save: (id: string | null, data: GrandmaInput) =>
    apiRequest<Grandma>({ method: id === null ? "POST" : "PUT", url: id === null ? collection : resource(id), data }),

  async changeStatus(id: string, status: GrandmaStatus) {
    // PUT requires the name, so read it from the server and leave optional fields untouched.
    const current = await grandmasApi.get(id)
    if (current.status === status) return current
    return grandmasApi.save(id, { name: current.name, status })
  },

  setOfMonth: (id: string) =>
    apiRequest<Grandma>({ method: "PUT", url: `${resource(id)}/grandma-of-month` }),
}
