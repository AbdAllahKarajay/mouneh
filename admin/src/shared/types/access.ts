/**
 * @type AccessContext, AccessRequirement, PermissionGroup
 * @feature shared
 * @purpose Access data the UI needs to evaluate permissions, and the labeled catalog shape.
 * @rules NOT the final auth/user schema. The Auth contract maps the Backend session to this
 *        shape. `null` means there is no signed-in admin.
 * @used-by permissions lib, usePermission, guards, PermissionPicker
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
  /** One key, or a list meaning "any of these keys". */
  requiredPermission?: string | readonly string[]
}

/** Labeled permission catalog group (for pickers and read-only lists). */
export type PermissionGroup = {
  id: string
  label: string
  /** `implies`: the view key this permission requires (granted with it, concept §12). */
  permissions: readonly { key: string; label: string; implies?: string
  /** Shown under the permission while choosing (what it needs to be useful). */
  hint?: string }[]
}
