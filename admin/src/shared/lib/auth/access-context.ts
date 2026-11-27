/**
 * @context AccessReactContext
 * @feature shared
 * @purpose React context that carries the signed-in admin's AccessContext.
 * @rules Defaults to `null` (no session). No fake session is ever provided.
 *        The provider is added in ADM-04 once the Auth contract and login exist.
 * @used-by useAccess, usePermission
 */
import { createContext } from "react"

import type { AccessContext } from "@/shared/types/access"

export const AccessReactContext = createContext<AccessContext | null>(null)
