/**
 * @component OrdersFilters
 * @feature orders
 * @purpose Filter and sort controls for the unified orders table: status, payment, type,
 *          grandma, scheduled, gift, creation date range, sort, customer chip, reset.
 * @props query (current OrdersQuery), onChange(update), onReset, hasFilters.
 * @layout Compact first row: status, sort and «فلاتر (n)». The less used filters (payment, type, grandma,
 *         scheduled, gift, creation dates) live in a Sheet (end side on desktop, bottom sheet on mobile).
 *         Every applied filter shows as a removable chip under the row, with «مسح الفلاتر».
 *         Presentation only: same query keys and the same onChange / onReset as before.
 * @rules - Exactly the Swagger GET /admin/orders params; all combine server-side.
 *        - Grandma filter only for admins with grandmas.view (its list is Part A data).
 *        - Date range filters the order creation date (`date_from` / `date_to`).
 *        - Long values never break the row: selects end in «…» (shared), a chip truncates its text (full text in title).
 * @uses DataTableFilterSelect, Input, Button, Badge, useGrandmaOptions, usePermission
 * @used-by OrdersPage
 */
import { FilterXIcon, SlidersHorizontalIcon, XIcon } from "lucide-react"

import { PERMISSIONS } from "@/app/config/permissions-config"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { useIsMobile } from "@/hooks/use-mobile"
import { orderStatusLabels, orderTypeLabels, ordersLabels, paymentStatusLabels } from "@/features/orders/labels"
import { ORDERS_SORTS, type OrdersFilterUpdate } from "@/features/orders/hooks/useOrdersQueryParams"
import type { OrdersQuery, OrdersSort } from "@/features/orders/types/order-api.types"
import {
  ORDER_STATUSES,
  ORDER_TYPES,
  PAYMENT_STATUSES,
  type OrderStatus,
  type OrderType,
  type PaymentStatus,
} from "@/features/orders/types/order.types"
import { DataTableFilterSelect } from "@/shared/components/data-table/DataTableFilterSelect"
import { usePermission } from "@/shared/hooks/usePermission"
import { useGrandmaOptions } from "@/shared/lib/reference/reference-data"

const f = ordersLabels.filters

const typeOptions = ORDER_TYPES.map((value) => ({ value, label: orderTypeLabels[value] }))
const statusOptions = ORDER_STATUSES.map((value) => ({ value, label: orderStatusLabels[value] }))
const paymentOptions = PAYMENT_STATUSES.map((value) => ({ value, label: paymentStatusLabels[value] }))
const sortOptions = ORDERS_SORTS.map((value) => ({ value, label: f.sorts[value] }))
const yesNoOptions = [
  { value: "true", label: ordersLabels.yes },
  { value: "false", label: ordersLabels.no },
]

function toBool(value: string | undefined) {
  return value === undefined ? undefined : value === "true"
}

function fromBool(value: boolean | undefined) {
  return value === undefined ? undefined : String(value)
}

export function OrdersFilters({
  query,
  onChange,
  onReset,
  hasFilters,
}: {
  query: OrdersQuery
  onChange: (update: OrdersFilterUpdate) => void
  onReset: () => void
  hasFilters: boolean
}) {
  const { can } = usePermission()
  const isMobile = useIsMobile()
  const canFilterGrandma = can(PERMISSIONS.grandmasView)
  const grandmas = useGrandmaOptions(canFilterGrandma)
  const grandmaOptions = (grandmas.data ?? []).map((g) => ({ value: g.id, label: g.name }))
  const grandmaName = grandmaOptions.find((g) => g.value === query.grandma_id)?.label

  // Applied filters as chips (status and sort stay visible in the row, so they are not repeated here).
  const chips: { key: string; label: string; clear: OrdersFilterUpdate }[] = []
  if (query.customer_id) chips.push({ key: "customer", label: f.customerFilter, clear: { customer_id: undefined } })
  if (query.payment_status) chips.push({ key: "payment", label: `${f.paymentStatus}: ${paymentStatusLabels[query.payment_status]}`, clear: { payment_status: undefined } })
  if (query.order_type) chips.push({ key: "type", label: `${f.type}: ${orderTypeLabels[query.order_type]}`, clear: { order_type: undefined } })
  if (query.grandma_id) chips.push({ key: "grandma", label: `${f.grandma}: ${grandmaName ?? "…"}`, clear: { grandma_id: undefined } })
  if (query.is_scheduled !== undefined) chips.push({ key: "scheduled", label: query.is_scheduled ? f.yesValue(f.scheduled) : f.noValue(f.scheduled), clear: { is_scheduled: undefined } })
  if (query.is_gift !== undefined) chips.push({ key: "gift", label: query.is_gift ? f.yesValue(f.gift) : f.noValue(f.gift), clear: { is_gift: undefined } })
  if (query.date_from) chips.push({ key: "from", label: `${f.dateFrom}: ${query.date_from}`, clear: { date_from: undefined } })
  if (query.date_to) chips.push({ key: "to", label: `${f.dateTo}: ${query.date_to}`, clear: { date_to: undefined } })
  const advancedCount = chips.filter((chip) => chip.key !== "customer").length

  return (
    <>
      <DataTableFilterSelect
        label={f.status}
        value={query.status}
        options={statusOptions}
        allLabel={ordersLabels.all}
        onChange={(value) => onChange({ status: value as OrderStatus | undefined })}
      />
      <DataTableFilterSelect
        label={f.sort}
        value={query.sort}
        options={sortOptions}
        onChange={(value) => onChange({ sort: (value as OrdersSort | undefined) ?? "created_at_desc" })}
      />
      <Sheet>
        <SheetTrigger asChild>
          <Button variant="outline" className="w-full gap-2 sm:w-auto">
            <SlidersHorizontalIcon />
            {f.more}
            {advancedCount > 0 && (
              <span className="grid min-w-5 place-items-center rounded-full bg-primary px-1 text-xs leading-5 text-primary-foreground tabular-nums">
                {advancedCount}
              </span>
            )}
          </Button>
        </SheetTrigger>
        <SheetContent
          side={isMobile ? "bottom" : "left"}
          className={isMobile ? "max-h-[85svh] rounded-t-[22px]" : "w-full sm:max-w-md"}
        >
          <SheetHeader>
            <SheetTitle>{f.panelTitle}</SheetTitle>
            <SheetDescription>{f.panelHint}</SheetDescription>
          </SheetHeader>
          <div className="grid gap-4 overflow-y-auto px-4 pb-2">
            <Field label={f.paymentStatus}>
              <DataTableFilterSelect
                label={f.paymentStatus}
                showLabel={false}
                value={query.payment_status}
                options={paymentOptions}
                allLabel={ordersLabels.all}
                className="w-full"
                onChange={(value) => onChange({ payment_status: value as PaymentStatus | undefined })}
              />
            </Field>
            <Field label={f.type}>
              <DataTableFilterSelect
                label={f.type}
                showLabel={false}
                value={query.order_type}
                options={typeOptions}
                allLabel={ordersLabels.all}
                className="w-full"
                onChange={(value) => onChange({ order_type: value as OrderType | undefined })}
              />
            </Field>
            {canFilterGrandma && (
              <Field label={f.grandma}>
                <DataTableFilterSelect
                  label={f.grandma}
                  showLabel={false}
                  value={query.grandma_id}
                  options={grandmaOptions}
                  allLabel={ordersLabels.all}
                  className="w-full"
                  onChange={(value) => onChange({ grandma_id: value })}
                />
              </Field>
            )}
            <div className="grid grid-cols-2 gap-3">
              <Field label={f.scheduled}>
                <DataTableFilterSelect
                  label={f.scheduled}
                  showLabel={false}
                  value={fromBool(query.is_scheduled)}
                  options={yesNoOptions}
                  allLabel={ordersLabels.all}
                  className="w-full"
                  onChange={(value) => onChange({ is_scheduled: toBool(value) })}
                />
              </Field>
              <Field label={f.gift}>
                <DataTableFilterSelect
                  label={f.gift}
                  showLabel={false}
                  value={fromBool(query.is_gift)}
                  options={yesNoOptions}
                  allLabel={ordersLabels.all}
                  className="w-full"
                  onChange={(value) => onChange({ is_gift: toBool(value) })}
                />
              </Field>
            </div>
            <fieldset className="grid gap-2">
              <legend className="mb-2 text-sm text-muted-foreground">{f.created}</legend>
              <div className="grid grid-cols-2 gap-3">
                <Input
                  type="date"
                  aria-label={f.dateFrom}
                  title={f.dateFrom}
                  value={query.date_from ?? ""}
                  max={query.date_to}
                  onChange={(event) => onChange({ date_from: event.target.value || undefined })}
                />
                <Input
                  type="date"
                  aria-label={f.dateTo}
                  title={f.dateTo}
                  value={query.date_to ?? ""}
                  min={query.date_from}
                  onChange={(event) => onChange({ date_to: event.target.value || undefined })}
                />
              </div>
            </fieldset>
          </div>
          <SheetFooter className="flex-row gap-2">
            <SheetClose asChild>
              <Button className="flex-1">{f.showResults}</Button>
            </SheetClose>
            {advancedCount > 0 && (
              <Button
                variant="ghost"
                onClick={() =>
                  onChange({
                    payment_status: undefined,
                    order_type: undefined,
                    grandma_id: undefined,
                    is_scheduled: undefined,
                    is_gift: undefined,
                    date_from: undefined,
                    date_to: undefined,
                  })
                }
              >
                {f.clearAdvanced}
              </Button>
            )}
          </SheetFooter>
        </SheetContent>
      </Sheet>
      {hasFilters && (
        <Button variant="ghost" onClick={onReset}>
          <FilterXIcon />
          {f.reset}
        </Button>
      )}
      {chips.length > 0 && (
        <ul aria-label={f.active} className="flex w-full flex-wrap gap-2">
          {chips.map((chip) => (
            <li key={chip.key} className="max-w-full min-w-0">
              <Badge
                variant="secondary"
                title={chip.label}
                className="m-fade h-8 max-w-full gap-1 border border-[var(--brand-stroke)] ps-3 pe-1 text-sm font-normal"
              >
                <span className="min-w-0 truncate">{chip.label}</span>
                <Button variant="ghost" size="icon-xs" aria-label={f.removeChip(chip.label)} onClick={() => onChange(chip.clear)}>
                  <XIcon />
                </Button>
              </Badge>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-2">
      <span className="text-sm text-muted-foreground">{label}</span>
      {children}
    </div>
  )
}
