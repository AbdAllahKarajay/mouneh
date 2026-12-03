import { z } from "zod"

import { subscriptionLabels as L } from "@/features/subscriptions/labels"
import type { Plan, PlanInput, RefundInput, Subscription } from "@/features/subscriptions/types/subscription.types"
import { isHttpUrl } from "@/shared/lib/url/http-url"
import { parseId } from "@/shared/lib/url/param-parsers"

const id = (message: string) => z.string().refine((value) => parseId(value) !== undefined, message)
const integer = z.string().trim().regex(/^\d+$/, L.plan.invalidNumber).transform(Number)
  .pipe(z.number({ error: L.plan.invalidNumber }).int().min(1, L.plan.invalidNumber).max(2_147_483_647, L.plan.invalidNumber))
const money = (min: number, message: string) => z.string().trim().regex(/^\d+(?:\.\d{1,2})?$/, message)
  .transform(Number).pipe(z.number({ error: message }).min(min, message).max(99_999_999.99, message))

export const planSchema = z.object({
  grandma_id: id(L.invalidId),
  box_id: id(L.plan.invalidBox),
  season_id: z.union([z.literal(""), id(L.invalidId)], { error: L.invalidId }).transform((value) => value || null),
  name: z.string().trim().min(1, L.plan.invalidName).max(200, L.plan.invalidName),
  plan_type: z.enum(["weekly", "seasonal"], L.plan.type),
  price: money(0, L.plan.invalidPrice),
  duration_days: integer,
  deliveries_count: integer,
  availability_status: z.enum(["active", "unavailable"], L.status),
  image_url: z.string().trim().refine((value) => !value || isHttpUrl(value), L.plan.invalidImage)
    .transform((value) => value || undefined),
}) satisfies z.ZodType<PlanInput>

export type PlanFields = z.input<typeof planSchema>

export function initialPlanFields(plan: Plan | null): PlanFields {
  return {
    grandma_id: plan?.grandma.id ?? "",
    box_id: plan?.box.id ?? "",
    season_id: plan?.season_id ?? "",
    name: plan?.name ?? "",
    plan_type: plan?.plan_type ?? "weekly",
    price: plan ? String(plan.price) : "",
    duration_days: plan ? String(plan.duration_days) : "",
    deliveries_count: plan ? String(plan.deliveries_count) : "",
    availability_status: plan?.availability_status ?? "unavailable",
    image_url: plan?.image_url ?? "",
  }
}

export const refundSchema = z.object({
  amount: money(0.01, L.refund.invalidAmount),
  reason: z.string().trim().min(1, L.refund.invalidReason).max(1000, L.refund.invalidReason),
}) satisfies z.ZodType<RefundInput>

export function refundableAmount(subscription: Subscription) {
  const { payment_transactions: transactions, refunds } = subscription
  if (!transactions || !refunds) return undefined
  const paid = transactions.reduce((sum, payment) => payment.status === "succeeded" ? sum + Math.round(payment.amount * 100) : sum, 0)
  const recorded = refunds.reduce((sum, refund) => sum + Math.round(refund.amount * 100), 0)
  return Math.max(0, paid - recorded) / 100
}
