/**
 * @schema managedEntitySchema
 * @feature delivery-shipping
 * @purpose Client-side validation for zone / country / company forms (Zod).
 * @rules Basic input rules only; the Backend validates for real (e.g. duplicate names).
 * @used-by EntityFormDialog
 */
import { z } from "zod"

import { deliveryShippingLabels } from "@/features/delivery-shipping/labels"
import type { ManagedEntityInput } from "@/features/delivery-shipping/types/managed-entity.types"

const c = deliveryShippingLabels.common

export type EntityFormValues = { name: string; fee: string; active: boolean }
export type EntityFormErrors = Partial<Record<"name" | "fee", string>>

const nameSchema = z.string().trim().min(1, { error: c.nameRequired }).max(100, { error: c.nameTooLong })

const feeSchema = z
  .string()
  .trim()
  .min(1, { error: c.feeRequired })
  .transform((value) => Number(value))
  .pipe(z.number({ error: c.feeInvalid }).min(0, { error: c.feeInvalid }))

export function validateEntityForm(
  values: EntityFormValues,
  hasFee: boolean
): { data: ManagedEntityInput | null; errors: EntityFormErrors } {
  const errors: EntityFormErrors = {}
  const name = nameSchema.safeParse(values.name)
  if (!name.success) errors.name = name.error.issues[0]?.message

  let fee: number | undefined
  if (hasFee) {
    const parsed = feeSchema.safeParse(values.fee)
    if (parsed.success) fee = parsed.data
    else errors.fee = parsed.error.issues[0]?.message
  }

  if (errors.name || errors.fee || !name.success) return { data: null, errors }
  return { data: { name: name.data, active: values.active, ...(hasFee ? { fee } : {}) }, errors }
}
