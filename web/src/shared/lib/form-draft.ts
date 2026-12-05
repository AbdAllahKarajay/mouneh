/**
 * @module shared/lib/form-draft
 * @purpose What a customer typed and has not sent yet, kept across a page refresh (sessionStorage).
 * @rules - sessionStorage only: the draft survives a refresh in the same tab and is gone when the tab closes, so
 *          personal details are not kept on the device.
 *        - Keys carry the owner ("guest" or the user id): one account never sees another's draft.
 *        - Never for passwords or OTP codes: callers leave those fields out.
 *        - Storage errors (private mode, full) are ignored: the form just starts empty.
 * @used-by useFormDraft, checkout useCheckout, auth logout / login
 */
const LEGACY_PREFIX = "mouneh.draft."
const PREFIX = "mouneh.draft.v2."

function store(): Storage | null {
  try {
    return window.sessionStorage
  } catch {
    return null
  }
}

export function draftKey(owner: string | number | null | undefined, name: string): string {
  return `${PREFIX}${owner ?? "guest"}.${name}`
}

export function readDraft<T>(key: string): T | null {
  try {
    const raw = store()?.getItem(key)
    return raw ? (JSON.parse(raw) as T) : null
  } catch {
    return null
  }
}

export function draftScalars(value: unknown, fields: readonly string[]) {
  if (!value || typeof value !== "object") return {}
  return Object.fromEntries(Object.entries(value).filter(([name, field]) =>
    fields.includes(name) && (typeof field === "boolean" || (typeof field === "string" && field.length <= 64 &&
      (name !== "guests_count" || /^[1-9]\d{0,5}$/.test(field)))),
  ))
}

// Earlier drafts could contain full address and contact objects.
const storage = store()
if (storage) {
  try {
    for (const key of Object.keys(storage)) {
      if (key.startsWith(LEGACY_PREFIX) && !key.startsWith(PREFIX)) storage.removeItem(key)
    }
  } catch {
    // Storage unavailable.
  }
}

export function writeDraft(key: string, value: unknown): void {
  try {
    store()?.setItem(key, JSON.stringify(value))
  } catch {
    // Not kept: nothing else to do.
  }
}

export function clearDraft(key: string): void {
  try {
    store()?.removeItem(key)
  } catch {
    // Nothing to clear.
  }
}

/** Drops every draft, or every draft not owned by `keepOwner`. */
export function clearDrafts(keepOwner?: string): void {
  const storage = store()
  if (!storage) return
  const keep = keepOwner ? `${PREFIX}${keepOwner}.` : null
  try {
    for (const key of Object.keys(storage)) {
      if (key.startsWith(PREFIX) && !(keep && key.startsWith(keep))) storage.removeItem(key)
    }
  } catch {
    // Nothing to clear.
  }
}

/** Drops one owner's drafts whose name starts with `group` (e.g. every "checkout." draft once the order is placed). */
export function clearDraftGroup(owner: string | number | null | undefined, group: string): void {
  const storage = store()
  if (!storage) return
  const start = draftKey(owner, group)
  try {
    for (const key of Object.keys(storage)) if (key.startsWith(start)) storage.removeItem(key)
  } catch {
    // Nothing to clear.
  }
}
