/**
 * @module shared/cart/cart-storage
 * @purpose Validates the carts read from localStorage, so corrupt or hand-edited data never breaks the site.
 * @rules Invalid lines are dropped one by one; a cart left empty (or with an unknown order type) is dropped; valid lines
 *        of another grandma than the first one are dropped too (no mixing). An invalid slot is forgotten.
 * @used-by cart-store (persist merge)
 * @spec concept §5
 */
import { z } from "zod/mini"
import type { Cart, CartItem, CartOwner } from "./cart-types"

const itemSchema = z.object({
  productId: z.string().check(z.minLength(1)),
  name: z.string(),
  imageUrl: z.nullable(z.string()),
  unitPrice: z.number().check(z.nonnegative()),
  saleUnit: z.string(),
  grandma: z.object({ id: z.string().check(z.minLength(1)), name: z.string() }),
  isBox: z.boolean(),
  fulfillmentType: z.enum(["ready", "made_to_order"]),
  allowScheduling: z.boolean(),
  leadTimeDays: z.nullable(z.number().check(z.nonnegative())),
  quantity: z.number().check(z.positive()),
})
const scheduleSchema = z.object({
  date: z.string().check(z.regex(/^\d{4}-\d{2}-\d{2}$/)),
  period: z.looseObject({
    id: z.union([z.string(), z.number()]),
    name: z.optional(z.nullable(z.string())),
    start_time: z.string(),
    end_time: z.string(),
  }),
})
const orderTypeSchema = z.enum(["regular", "shipping", "event"])

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value)

function sanitizeCart(value: unknown): Cart | null {
  if (!isRecord(value) || !Array.isArray(value.items)) return null
  const orderType = orderTypeSchema.safeParse(value.orderType)
  if (!orderType.success) return null
  const valid = value.items.flatMap((item): CartItem[] => {
    const parsed = itemSchema.safeParse(item)
    return parsed.success ? [parsed.data] : []
  })
  const items = valid.filter((item) => item.grandma.id === valid[0].grandma.id)
  if (items.length === 0) return null
  const schedule = scheduleSchema.safeParse(value.schedule)
  return {
    orderType: orderType.data,
    items,
    ...(schedule.success && { schedule: { date: schedule.data.date, period: { ...schedule.data.period, id: String(schedule.data.period.id) } } }),
  }
}

export function sanitizeCarts(saved: unknown) {
  const source = isRecord(saved) ? saved : {}
  const carts: Record<CartOwner, Cart> = {}
  for (const [owner, value] of Object.entries(isRecord(source.carts) ? source.carts : {})) {
    const cart = sanitizeCart(value)
    if (cart) carts[owner] = cart
  }
  const conflict = isRecord(source.mergeConflict) ? source.mergeConflict.userId : undefined
  const userId = typeof conflict === "string" || typeof conflict === "number" ? String(conflict) : null
  // A conflict is only real while both carts still exist.
  const mergeConflict = userId !== null && carts.guest && carts[userId] ? { userId } : null
  const shippingCountryId = typeof source.shippingCountryId === "string" ? source.shippingCountryId : undefined
  return { carts, mergeConflict, shippingCountryId }
}
