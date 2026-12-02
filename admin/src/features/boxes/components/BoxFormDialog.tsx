/**
 * @component BoxFormDialog
 * @feature boxes
 * @purpose Add / edit a box (concept §18): grandma, category, season, name, description, price,
 *          sale unit, storage, publish status, fulfillment (lead time / stock), scheduling,
 *          sales channels incl. shipping eligibility, contents with quantities.
 * @props boxId (null = add), onClose.
 * @data Loads the box (edit) and lookups through boxes hooks; saves with useSaveBox
 *       (POST / PUT /admin/products with `box`).
 * @rules - Guides the Swagger rules; the Backend enforces them (422 / 409):
 *          made_to_order ⇒ lead time ≥ 1, scheduling on, no stock; ready ⇒ stock required;
 *          shipping only when the category allows it (`allows_shipping`, v3.1.0) and every product
 *          in the box is shippable.
 *        - No QR / voice-message linking in the dashboard (Farah, 2026-12-01): an existing
 *          `voice_message_id` is sent back unchanged; new boxes send none.
 *        - Field permissions (Backend): price / stock ← products.manage_price_stock; status,
 *          fulfillment, lead time, scheduling and channels ← products.manage_availability_publish.
 *          Without the key the fields are disabled; a new box then stays a draft.
 *        - Changing the grandma clears product contents (and an existing voice link, which must
 *          belong to the same grandma).
 *        - Product fields are built here until Part A's shared fields component exists (C8).
 * @uses FormDialog, form fields, useBoxLookups, useGrandmaContent, useVoiceMessages, boxesApi
 * @used-by BoxesPage
 */
import { PlusIcon, Trash2Icon } from "lucide-react"
import { useState, type ReactNode } from "react"

import { PERMISSIONS } from "@/app/config/permissions-config"
import { Button } from "@/components/ui/button"
import { useBox, useBoxLookups, useGrandmaContent, useSaveBox } from "@/features/boxes/hooks/useBoxes"
import { boxesLabels, fulfillmentLabels, productStatusLabels } from "@/features/boxes/labels"
import type { Box, BoxContentItem, FulfillmentType, ProductInput, ProductStatus } from "@/features/boxes/types/box.types"
import { ErrorState } from "@/shared/components/error-state/ErrorState"
import { FormDialog } from "@/shared/components/form-dialog/FormDialog"
import { NumberField } from "@/shared/components/form-fields/NumberField"
import { SelectField } from "@/shared/components/form-fields/SelectField"
import { SwitchField } from "@/shared/components/form-fields/SwitchField"
import { TextareaField } from "@/shared/components/form-fields/TextareaField"
import { TextField } from "@/shared/components/form-fields/TextField"
import { LoadingState } from "@/shared/components/loading-state/LoadingState"
import { usePermission } from "@/shared/hooks/usePermission"

const F = boxesLabels.form
const E = F.errors
const NONE = "__none__"

type Values = Omit<Box, "id" | "images" | "price" | "lead_time_days" | "stock" | "items"> & {
  price: string
  lead_time_days: string
  stock: string
  items: (Omit<BoxContentItem, "quantity"> & { quantity: string })[]
}

const EMPTY: Values = {
  grandma_id: "",
  category_id: "",
  season_id: null,
  name: "",
  description: "",
  price: "",
  sale_unit: "",
  storage_method: "",
  status: "draft",
  fulfillment_type: "ready",
  lead_time_days: "",
  stock: "",
  allow_scheduling: false,
  channels: { regular: true, shipping: false, event: false },
  voice_message_id: null,
  items: [],
}

function toValues(box: Box): Values {
  return {
    ...box,
    price: String(box.price),
    lead_time_days: box.lead_time_days === null ? "" : String(box.lead_time_days),
    stock: box.stock === null ? "" : String(box.stock),
    items: box.items.map((item) => ({ ...item, quantity: String(item.quantity) })),
  }
}

const isMoney = (value: string) => value !== "" && Number(value) >= 0 && Math.abs(Math.round(Number(value) * 100) - Number(value) * 100) < 1e-6

function validate(v: Values): Record<string, string> {
  const errors: Record<string, string> = {}
  if (!v.grandma_id) errors.grandma = E.grandma
  if (!v.category_id) errors.category = E.category
  if (!v.name.trim() || v.name.trim().length > 200) errors.name = E.name
  if (!isMoney(v.price)) errors.price = E.price
  if (!v.sale_unit.trim() || v.sale_unit.trim().length > 50) errors.saleUnit = E.saleUnit
  if (v.fulfillment_type === "made_to_order") {
    const days = Number(v.lead_time_days)
    if (!Number.isInteger(days) || days < 1) errors.leadTime = E.leadTime
  } else if (v.stock === "" || Number(v.stock) < 0) {
    errors.stock = E.stock
  }
  if (v.items.length === 0) errors.items = E.items
  else if (v.items.some((item) => (!item.product_id && !item.item_name.trim()) || !(Number(item.quantity) > 0))) errors.items = E.item
  return errors
}

function toInput(v: Values): ProductInput {
  const madeToOrder = v.fulfillment_type === "made_to_order"
  return {
    grandma_id: v.grandma_id,
    category_id: v.category_id,
    season_id: v.season_id,
    name: v.name.trim(),
    description: v.description.trim() || null,
    price: Number(v.price),
    sale_unit: v.sale_unit.trim(),
    storage_method: v.storage_method.trim() || null,
    status: v.status,
    fulfillment_type: v.fulfillment_type,
    lead_time_days: madeToOrder ? Number(v.lead_time_days) : v.lead_time_days ? Number(v.lead_time_days) : null,
    stock: madeToOrder ? null : Number(v.stock),
    allow_scheduling: madeToOrder ? true : v.allow_scheduling,
    channels: v.channels,
    box: {
      voice_message_id: v.voice_message_id,
      items: v.items.map((item) =>
        item.product_id
          ? { product_id: item.product_id, quantity: Number(item.quantity) }
          : { item_name: item.item_name.trim(), quantity: Number(item.quantity) }
      ),
    },
  }
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="flex flex-col gap-3 rounded-lg border p-3">
      <legend className="px-1 text-sm font-semibold">{title}</legend>
      {children}
    </fieldset>
  )
}

export function BoxFormDialog({ boxId, onClose }: { boxId: string | null; onClose: () => void }) {
  const box = useBox(boxId, { alwaysFresh: true })
  // Lookups start together with the box (no waterfall); BoxForm reads the same cached queries.
  useBoxLookups()

  if (boxId && (!box.data)) {
    return (
      <FormDialog title={F.editTitle} onClose={onClose} onSubmit={() => false} submitDisabled>
        {box.error ? <ErrorState kind={box.error.kind} description={box.error.message} onRetry={box.refetch} /> : <LoadingState className="min-h-32" />}
      </FormDialog>
    )
  }
  return <BoxForm boxId={boxId} initial={box.data ? toValues(box.data) : EMPTY} onClose={onClose} />
}

function BoxForm({ boxId, initial, onClose }: { boxId: string | null; initial: Values; onClose: () => void }) {
  const [v, setV] = useState<Values>(initial)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const lookups = useBoxLookups()
  const save = useSaveBox(boxId)
  const { can } = usePermission()
  // The Backend answers 403 when these fields change without their own permission.
  const canPrice = can(PERMISSIONS.productsManagePriceStock)
  const canPublish = can(PERMISSIONS.productsManageAvailabilityPublish)
  const lockPublish = boxId !== null && !canPublish
  const products = useGrandmaContent(v.grandma_id || null)

  const set = <K extends keyof Values>(key: K, value: Values[K]) => setV((current) => ({ ...current, [key]: value }))
  const madeToOrder = v.fulfillment_type === "made_to_order"
  const productOptions = products.data ?? []
  const shippableById = new Map(productOptions.map((p) => [p.id, p.shippable]))
  const contentBlocksShipping = v.items.some((item) => item.product_id && shippableById.get(item.product_id) === false)
  const category = lookups.categories.data?.find((c) => c.id === v.category_id)
  const categoryBlocksShipping = category ? !category.allows_shipping : false
  const shippingBlocked = contentBlocksShipping || categoryBlocksShipping
  const hasTextItems = v.items.some((item) => !item.product_id)

  const options = (list: { id: string; name: string }[] | undefined) => (list ?? []).map((o) => ({ value: o.id, label: o.name }))

  function updateItem(index: number, change: Partial<Values["items"][number]>) {
    set(
      "items",
      v.items.map((item, i) => (i === index ? { ...item, ...change } : item))
    )
  }

  return (
    <FormDialog
      wide
      title={boxId ? F.editTitle : F.addTitle}
      description={`${F.description} ${F.sharedNote}`}
      onClose={onClose}
      onSubmit={async () => {
        const next = validate(v)
        setErrors(next)
        if (Object.keys(next).length > 0) return false
        await save.run(toInput({ ...v, channels: { ...v.channels, shipping: v.channels.shipping && (lockPublish || !shippingBlocked) } }))
      }}
    >
      <Section title={F.sections.basics}>
        <div className="grid gap-3 sm:grid-cols-2">
          <SelectField
            label={F.grandma}
            apiField="grandma_id"
            required
            options={options(lookups.grandmas.data)}
            value={v.grandma_id || undefined}
            error={errors.grandma ?? lookups.grandmas.error?.message}
            onValueChange={(value) =>
              setV((current) => ({
                ...current,
                grandma_id: value,
                voice_message_id: null,
                items: current.items.filter((item) => !item.product_id),
              }))
            }
          />
          <SelectField
            label={F.category}
            apiField="category_id"
            required
            options={options(lookups.categories.data)}
            value={v.category_id || undefined}
            error={errors.category ?? lookups.categories.error?.message}
            onValueChange={(value) => set("category_id", value)}
          />
          <SelectField
            label={F.season}
            apiField="season_id"
            options={[{ value: NONE, label: F.noSeason }, ...options(lookups.seasons.data)]}
            value={v.season_id ?? NONE}
            onValueChange={(value) => set("season_id", value === NONE ? null : value)}
          />
          <TextField label={F.name} apiField="name" required maxLength={200} value={v.name} error={errors.name} onChange={(e) => set("name", e.target.value)} />
        </div>
        <TextareaField label={F.descriptionField} apiField="description" value={v.description} onChange={(e) => set("description", e.target.value)} />
      </Section>

      <Section title={F.sections.sale}>
        <div className="grid gap-3 sm:grid-cols-3">
          <NumberField label={F.price} apiField="price" disabled={!canPrice} required min={0} step={0.01} value={v.price} error={errors.price} onChange={(e) => set("price", e.target.value)} />
          <TextField label={F.saleUnit} apiField="sale_unit" required maxLength={50} value={v.sale_unit} error={errors.saleUnit} onChange={(e) => set("sale_unit", e.target.value)} />
          <SelectField
            label={F.status}
            apiField="status"
            disabled={!canPublish}
            required
            options={(Object.keys(productStatusLabels) as ProductStatus[]).map((value) => ({ value, label: productStatusLabels[value] }))}
            value={v.status}
            onValueChange={(value) => set("status", value as ProductStatus)}
          />
          <SelectField
            label={F.fulfillment}
            apiField="fulfillment_type"
            disabled={lockPublish}
            required
            options={(Object.keys(fulfillmentLabels) as FulfillmentType[]).map((value) => ({ value, label: fulfillmentLabels[value] }))}
            value={v.fulfillment_type}
            onValueChange={(value) => set("fulfillment_type", value as FulfillmentType)}
          />
          <NumberField
            label={F.leadTime}
            apiField="lead_time_days"
            disabled={lockPublish}
            required={madeToOrder}
            min={1}
            step={1}
            value={v.lead_time_days}
            error={errors.leadTime}
            onChange={(e) => set("lead_time_days", e.target.value)}
          />
          {!madeToOrder && (
            <NumberField label={F.stock} apiField="stock" disabled={!canPrice} required min={0} value={v.stock} error={errors.stock} onChange={(e) => set("stock", e.target.value)} />
          )}
        </div>
        <TextField label={F.storage} apiField="storage_method" maxLength={500} value={v.storage_method} onChange={(e) => set("storage_method", e.target.value)} />
        <SwitchField
          label={F.allowScheduling}
            apiField="allow_scheduling"
          description={madeToOrder ? F.madeToOrderScheduling : undefined}
          checked={madeToOrder || v.allow_scheduling}
          disabled={madeToOrder || lockPublish}
          onCheckedChange={(checked) => set("allow_scheduling", checked)}
        />
      </Section>

      <Section title={F.sections.channels}>
        <div className="grid gap-3 sm:grid-cols-3">
          {(["regular", "shipping", "event"] as const).map((channel) => (
            <SwitchField
              key={channel}
              label={boxesLabels.channels[channel]}
              apiField={`channels.${channel}`}
              checked={channel === "shipping" ? v.channels.shipping && !shippingBlocked : v.channels[channel]}
              disabled={lockPublish || (channel === "shipping" && shippingBlocked)}
              onCheckedChange={(checked) => set("channels", { ...v.channels, [channel]: checked })}
            />
          ))}
        </div>
        {shippingBlocked && (
          <p className="rounded-md bg-warning/15 px-3 py-2 text-sm">
            {categoryBlocksShipping ? F.shippingCategoryBlocked : F.shippingBlocked}
          </p>
        )}
        {!shippingBlocked && v.channels.shipping && hasTextItems && <p className="text-sm text-muted-foreground">{F.shippingFreeText}</p>}
      </Section>

      <Section title={F.sections.contents}>
        {!v.grandma_id ? (
          <p className="text-sm text-muted-foreground">{F.pickGrandmaFirst}</p>
        ) : (
          <>
            {v.items.map((item, index) => (
              <div key={index} className="grid items-end gap-2 sm:grid-cols-[1fr_8rem_auto]">
                {item.product_id !== null ? (
                  <SelectField
                    label={F.product}
                    required
                    options={productOptions.map((p) => ({ value: p.id, label: p.name }))}
                    value={item.product_id || undefined}
                    onValueChange={(value) => updateItem(index, { product_id: value })}
                  />
                ) : (
                  <TextField
                    label={F.itemName}
                    required
                    maxLength={200}
                    value={item.item_name}
                    onChange={(e) => updateItem(index, { item_name: e.target.value })}
                  />
                )}
                <NumberField label={F.quantity} required min={0.01} step="any" value={item.quantity} onChange={(e) => updateItem(index, { quantity: e.target.value })} />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={F.removeItem}
                  onClick={() => set("items", v.items.filter((_, i) => i !== index))}
                >
                  <Trash2Icon />
                </Button>
              </div>
            ))}
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => set("items", [...v.items, { product_id: "", item_name: "", quantity: "1" }])}
              >
                <PlusIcon />
                {F.addProductItem}
              </Button>
              <Button type="button" variant="outline" size="sm" onClick={() => set("items", [...v.items, { product_id: null, item_name: "", quantity: "1" }])}>
                <PlusIcon />
                {F.addTextItem}
              </Button>
            </div>
          </>
        )}
        {errors.items && (
          <p role="alert" className="text-sm text-destructive">
            {errors.items}
          </p>
        )}
      </Section>

    </FormDialog>
  )
}
