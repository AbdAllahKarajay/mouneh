/**
 * @type AccessContext
 * @feature shared
 * @purpose The minimum access data the UI needs to evaluate permissions.
 * @rules NOT the final auth/user schema. The Auth contract (ADM-04) maps the Backend
 *        session to this shape. `null` means there is no signed-in admin.
 * @used-by permissions lib, usePermission, guards
 */
export type AccessContext = {
  isSuperAdmin: boolean
  permissions: readonly string[]
}

/** Who can see an item regardless of permission keys. */
export type AccessVisibility = "all" | "super_admin"

/** Anything that declares access requirements (sidebar items, routes, actions). */
export type AccessRequirement = {
  visibility?: AccessVisibility
  requiredPermission?: string
}
