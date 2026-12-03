import { z } from "zod"

import { toProductInput } from "@/features/products/api/products.api"
import { productLabels } from "@/features/products/labels"
import type { Product, ProductInput } from "@/features/products/types/product.types"
import { parseId } from "@/shared/lib/url/param-parsers"

const E = productLabels.errors
const optionalNumber = z.string().transform((value) => value.trim() ? Number(value) : null)
const id = (message: string) => z.string().refine((value) => parseId(value) !== undefined, message)
const isValidPrice = (price: number) => {
  const cents = price * 100
  return Math.abs(cents - Math.round(cents)) <= Number.EPSILON * Math.max(1, Math.abs(cents))
}

export const productFormSchema = z.object({
  name: z.string().trim().min(1, E.name).max(200, E.name),
  category_id: id(E.category),
  grandma_id: id(E.grandma),
  season_id: z.union([z.literal(""), id(E.season)], { error: E.season }).transform((value) => value || null),
  description: z.string().trim().transform((value) => value || null),
  price: z.string().trim().min(1, E.price).transform(Number)
    .pipe(z.number({ error: E.price }).min(0, E.price).max(99_999_999.99, E.price).refine(isValidPrice, E.price)),
  sale_unit: z.string().trim().min(1, E.unit).max(50, E.unit),
  storage_method: z.string().trim().max(500, E.storage).transform((value) => value || null),
  stock: optionalNumber.pipe(z.number({ error: E.stock }).min(0, E.stock).nullable()),
  lead_time_days: optionalNumber.pipe(z.number({ error: E.leadTime }).int(E.leadTime).min(1, E.leadTime).max(2_147_483_647, E.leadTime).nullable()),
  status: z.enum(["draft", "active", "hidden"], E.status),
  fulfillment_type: z.enum(["ready", "made_to_order"], E.fulfillment),
  allow_scheduling: z.boolean(E.scheduling),
  channels: z.object({ regular: z.boolean(E.channel), shipping: z.boolean(E.channel), event: z.boolean(E.channel) }),
}).superRefine((value, context) => {
  if (value.fulfillment_type === "ready" && value.stock === null) {
    context.addIssue({ code: "custom", path: ["stock"], message: E.stock })
  }
  if (value.fulfillment_type === "made_to_order" && value.lead_time_days === null) {
    context.addIssue({ code: "custom", path: ["lead_time_days"], message: E.leadTime })
  }
}).transform((value): ProductInput => ({
  ...value,
  stock: value.fulfillment_type === "made_to_order" ? null : value.stock,
  allow_scheduling: value.fulfillment_type === "made_to_order" || value.allow_scheduling,
}))

export type ProductFormValues = z.input<typeof productFormSchema>

export function initialProductValues(product: Product | null): ProductFormValues {
  if (!product) {
    return {
      name: "", category_id: "", grandma_id: "", season_id: "", description: "",
      price: "", sale_unit: "", storage_method: "", stock: "", lead_time_days: "",
      status: "draft", fulfillment_type: "ready", allow_scheduling: false,
      channels: { regular: true, shipping: false, event: false },
    }
  }
  const initial = toProductInput(product)
  return {
    ...initial,
    season_id: initial.season_id ?? "",
    description: initial.description ?? "",
    price: String(initial.price),
    storage_method: initial.storage_method ?? "",
    stock: initial.stock == null ? "" : String(initial.stock),
    lead_time_days: initial.lead_time_days == null ? "" : String(initial.lead_time_days),
  }
}
