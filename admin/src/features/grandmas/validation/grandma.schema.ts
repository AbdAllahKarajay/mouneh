import { z } from "zod"

import { grandmasLabels } from "@/features/grandmas/labels"
import { isHttpUrl } from "@/shared/lib/url/http-url"

const E = grandmasLabels.errors
const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, E.invalidTime)

export const grandmaInputSchema = z.object({
  name: z.string().trim().min(1, E.nameRequired).max(100, E.nameTooLong),
  status: z.enum(["pending", "active", "unavailable"], E.invalidStatus),
  image_url: z.string().min(1, E.replaceImage).refine((value) => !value || isHttpUrl(value), E.invalidImage).optional(),
  bio: z.string().optional(),
  story: z.string().optional(),
  admin_phone: z.string().min(1, E.replacePhone).refine((value) => !value || (value.length >= 6 && value.length <= 20), E.invalidPhone).optional(),
  order_hours_from: z.string().min(1, E.replaceTime).pipe(time).optional(),
  order_hours_to: z.string().min(1, E.replaceTime).pipe(time).optional(),
})
