/**
 * @hook useListParams, useUrlParam
 * @feature shared
 * @purpose URL search params as the only state of a list: filters, search, sort, page, limit.
 * @rules - Defaults never appear in the URL; invalid values are removed (replace, no history entry).
 *        - Changing a filter or the limit returns to page 1. User changes push a history entry,
 *          so back / forward work.
 *        - Params the list does not own (e.g. a tab) are left untouched.
 *        - Specs must be module constants (stable identity).
 * @used-by feature list hooks
 */
import { useCallback, useEffect, useMemo } from "react"
import { useSearchParams } from "react-router-dom"

import { parsePage } from "@/shared/lib/url/param-parsers"
import type { PaginationParams } from "@/shared/types/pagination"

export const PAGE_SIZES = [10, 20, 50] as const
export const DEFAULT_LIMIT = 20

export type ListFilterSpec<T> = {
  /** URL param name (may differ from the API name). */
  param: string
  parse: (raw: string) => T | undefined
  default?: T
  /** Sort and similar: not counted as a filter and kept by "reset". */
  isControl?: boolean
}

export type ListSpec<F extends object> = {
  filters: { [K in keyof F]-?: ListFilterSpec<NonNullable<F[K]>> }
}

type AnyFilter = ListFilterSpec<unknown>
const filtersOf = (spec: { filters: object }) => Object.entries(spec.filters) as [string, AnyFilter][]

function parse<F extends object>(spec: ListSpec<F>, params: URLSearchParams): F & PaginationParams {
  const limit = Number(params.get("limit"))
  const query: Record<string, unknown> = {
    page: parsePage(params.get("page") ?? "") ?? 1,
    limit: (PAGE_SIZES as readonly number[]).includes(limit) ? limit : DEFAULT_LIMIT,
  }
  for (const [key, filter] of filtersOf(spec)) {
    const raw = params.get(filter.param)
    const value = (raw === null ? undefined : filter.parse(raw)) ?? filter.default
    if (value !== undefined) query[key] = value
  }
  return query as F & PaginationParams
}

function write(spec: { filters: object }, query: object, base: URLSearchParams): URLSearchParams {
  const out = new URLSearchParams(base)
  const values = query as Record<string, unknown>
  const put = (name: string, value: unknown, fallback: unknown) => {
    if (value === undefined || value === "" || value === fallback) out.delete(name)
    else out.set(name, String(value))
  }
  for (const [key, filter] of filtersOf(spec)) put(filter.param, values[key], filter.default)
  put("page", values.page, 1)
  put("limit", values.limit, DEFAULT_LIMIT)
  return out
}

export function useListParams<F extends object>(spec: ListSpec<F>) {
  const [params, setParams] = useSearchParams()
  const query = useMemo(() => parse(spec, params), [spec, params])

  // Drop invalid and default values without a history entry.
  useEffect(() => {
    const clean = write(spec, parse(spec, params), params)
    if (clean.toString() !== params.toString()) setParams(clean, { replace: true })
  }, [params, setParams, spec])

  const apply = useCallback(
    (change: object, replace = false) => {
      const next = write(spec, { ...parse(spec, params), ...change }, params)
      if (next.toString() !== params.toString()) setParams(next, { replace })
    },
    [params, setParams, spec]
  )

  const updateFilters = useCallback((update: Partial<F>) => apply({ ...update, page: 1 }), [apply])
  const setPage = useCallback((page: number) => apply({ page }), [apply])
  /** For automatic corrections (page past the end): no history entry. */
  const correctPage = useCallback((page: number) => apply({ page }, true), [apply])
  const setLimit = useCallback((limit: number) => apply({ limit, page: 1 }), [apply])
  const resetFilters = useCallback(() => {
    const cleared: Record<string, unknown> = { page: 1 }
    for (const [key, filter] of filtersOf(spec)) if (!filter.isControl) cleared[key] = undefined
    apply(cleared)
  }, [apply, spec])

  const values = query as Record<string, unknown>
  const hasFilters = filtersOf(spec).some(([key, filter]) => !filter.isControl && values[key] !== undefined)

  return { query, updateFilters, setPage, correctPage, setLimit, resetFilters, hasFilters }
}

/** One standalone URL param (a tab, a picked grandma, a second table's page). */
export function useUrlParam<T extends string | number>(
  name: string,
  parseValue: (raw: string) => T | undefined,
  fallback: T | null = null
) {
  const [params, setParams] = useSearchParams()
  const raw = params.get(name)
  const value = (raw === null ? undefined : parseValue(raw)) ?? fallback

  useEffect(() => {
    if (raw === null) return
    const parsed = parseValue(raw)
    if (parsed !== undefined && parsed !== fallback) return
    const next = new URLSearchParams(params)
    next.delete(name)
    setParams(next, { replace: true })
  }, [fallback, name, params, parseValue, raw, setParams])

  const setValue = useCallback(
    (next: T | null, replace = false) => {
      const out = new URLSearchParams(params)
      if (next === null || next === fallback) out.delete(name)
      else out.set(name, String(next))
      if (out.toString() !== params.toString()) setParams(out, { replace })
    },
    [fallback, name, params, setParams]
  )

  return [value, setValue] as const
}
