/**
 * @type RouteHandle
 * @feature app
 * @purpose Metadata attached to routes through the router `handle` field.
 * @rules Titles are user-facing Arabic strings taken from labels files.
 * @used-by router.tsx, SiteHeader
 */
export type RouteHandle = {
  title?: string
}
