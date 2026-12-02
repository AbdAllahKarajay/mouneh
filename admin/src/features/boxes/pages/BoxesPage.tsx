/**
 * @page BoxesPage
 * @feature boxes
 * @purpose Boxes screen (work split 2026-11-28, concept §18): boxes list with add / edit and
 *          images, and a tab for grandma voice recordings.
 * @data useBoxes → boxesApi.list (GET /admin/products?is_box=true, search + status + paging).
 * @rules - Sub-page under «المنتجات» in the sidebar (concept §13: not a section of its own).
 *        - Route needs products.view or products.create_edit; add / edit / images need
 *          products.create_edit (Swagger).
 *        - Packaging options are not here: the Swagger has no endpoint for them (§12 Q16).
 * @uses DataTable, Tabs, BoxFormDialog, BoxImagesDialog, VoiceMessagesPanel, usePermission
 * @used-by part-b-routes.tsx (/admin/products/boxes)
 * @spec concept.md §18 · swagger /admin/products, /admin/grandmas/{id}/voice-messages
 */
import { GiftIcon, ImageIcon, MicIcon, PencilIcon, PlusIcon, SearchXIcon } from "lucide-react"
import { useMemo, useState } from "react"

import { PERMISSIONS } from "@/app/config/permissions-config"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { BoxFormDialog } from "@/features/boxes/components/BoxFormDialog"
import { BoxImagesDialog } from "@/features/boxes/components/BoxImagesDialog"
import { VoiceMessagesPanel } from "@/features/boxes/components/VoiceMessagesPanel"
import { useBoxes } from "@/features/boxes/hooks/useBoxes"
import { availabilityLabels, boxesLabels, productStatusLabels } from "@/features/boxes/labels"
import type { BoxListItem, ProductStatus } from "@/features/boxes/types/box.types"
import { DataTable } from "@/shared/components/data-table/DataTable"
import { DataTableFilterSelect } from "@/shared/components/data-table/DataTableFilterSelect"
import { DataTableRowActions, type RowAction } from "@/shared/components/data-table/DataTableRowActions"
import { createDataTableColumnHelper } from "@/shared/components/data-table/data-table-features"
import { StatusBadge, type StatusTone } from "@/shared/components/status-badge/StatusBadge"
import { PAGE_SIZES, useUrlParam } from "@/shared/hooks/useListParams"
import { usePermission } from "@/shared/hooks/usePermission"
import { parseOneOf } from "@/shared/lib/url/param-parsers"
import { formatAmount } from "@/shared/lib/format/number"

const L = boxesLabels.list
const col = createDataTableColumnHelper<BoxListItem>()
const statusTones: Record<ProductStatus, StatusTone> = { draft: "neutral", active: "success", hidden: "warning" }
const statusOptions = (Object.keys(productStatusLabels) as ProductStatus[]).map((value) => ({ value, label: productStatusLabels[value] }))

type Dialog =
  | { kind: "form"; boxId: string | null }
  | { kind: "images"; box: BoxListItem }
  | null

function BoxesTab() {
  const { can } = usePermission()
  const canEdit = can(PERMISSIONS.productsCreateEdit)
  // The Backend requires the price key to create (there is no product without a price).
  const canAdd = canEdit && can(PERMISSIONS.productsManagePriceStock)
  const list = useBoxes()
  const [dialog, setDialog] = useState<Dialog>(null)

  const columns = useMemo(
    () =>
      col.columns([
        col.accessor("name", {
          header: L.name,
          enableSorting: false,
          cell: ({ row }) => (
            <span className="flex items-center gap-2">
              {row.original.image_url ? (
                <img src={row.original.image_url} alt="" className="size-9 shrink-0 rounded-md bg-muted object-cover" loading="lazy" />
              ) : (
                <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-muted">
                  <GiftIcon className="size-4 text-muted-foreground" aria-hidden="true" />
                </span>
              )}
              <span className="font-medium">{row.original.name}</span>
            </span>
          ),
        }),
        col.accessor("grandma_name", { header: L.grandma, enableSorting: false }),
        col.display({
          id: "price",
          header: L.price,
          cell: ({ row }) => (
            <span className="whitespace-nowrap tabular-nums">
              {formatAmount(row.original.price)} / {row.original.sale_unit}
            </span>
          ),
        }),
        col.accessor("items_count", { header: L.contents, enableSorting: false, cell: ({ getValue }) => L.itemsCount(getValue()) }),
        col.accessor("stock", { header: L.stock, enableSorting: false, cell: ({ getValue }) => getValue() ?? "—" }),
        col.accessor("channels", {
          header: L.channels,
          enableSorting: false,
          cell: ({ getValue }) => (
            <span className="flex flex-wrap gap-1">
              {(["regular", "shipping", "event"] as const)
                .filter((channel) => getValue()[channel])
                .map((channel) => (
                  <Badge key={channel} variant="outline" className="font-normal">
                    {boxesLabels.channels[channel]}
                  </Badge>
                ))}
            </span>
          ),
        }),
        col.accessor("availability", {
          header: L.availability,
          enableSorting: false,
          cell: ({ getValue }) => availabilityLabels[getValue()],
        }),
        col.accessor("status", {
          header: L.status,
          enableSorting: false,
          cell: ({ getValue }) => <StatusBadge label={productStatusLabels[getValue()]} tone={statusTones[getValue()]} />,
        }),
        col.display({
          id: "actions",
          header: () => <span className="sr-only">{L.edit}</span>,
          cell: ({ row }) => {
            const box = row.original
            const actions: RowAction[] = []
            if (canEdit) {
              actions.push(
                { label: L.edit, icon: PencilIcon, onSelect: () => setDialog({ kind: "form", boxId: box.id }) },
                { label: L.images, icon: ImageIcon, onSelect: () => setDialog({ kind: "images", box }) }
              )
            }
            return actions.length > 0 ? <DataTableRowActions actions={actions} /> : null
          },
        }),
      ]),
    [canEdit]
  )

  return (
    <>
      <DataTable
        columns={columns}
        data={list.data?.data ?? []}
        getRowId={(box) => box.id}
        isLoading={list.isLoading}
        isFetching={list.isFetching}
        error={list.error}
        onRetry={list.refetch}
        isRetrying={list.isRetrying}
        emptyIcon={list.hasFilters ? SearchXIcon : GiftIcon}
        emptyTitle={list.hasFilters ? L.emptyFiltered : L.empty}
        search={{ ...list.search, placeholder: L.searchPlaceholder }}
        filters={
          <DataTableFilterSelect
            label={L.filterStatus}
            value={list.query.status}
            options={statusOptions}
            allLabel={L.all}
            onChange={(value) => list.setStatus(value as ProductStatus | undefined)}
          />
        }
        actions={
          canAdd ? (
            <Button size="sm" onClick={() => setDialog({ kind: "form", boxId: null })}>
              <PlusIcon />
              {L.add}
            </Button>
          ) : undefined
        }
        pagination={
          list.data
            ? {
                page: list.query.page,
                pageSize: list.query.limit,
                total: list.data.meta.total,
                onPageChange: list.setPage,
                onPageSizeChange: list.setLimit,
                pageSizeOptions: PAGE_SIZES,
              }
            : undefined
        }
      />
      {dialog?.kind === "form" && <BoxFormDialog boxId={dialog.boxId} onClose={() => setDialog(null)} />}
      {dialog?.kind === "images" && (
        <BoxImagesDialog boxId={dialog.box.id} boxName={dialog.box.name} onClose={() => setDialog(null)} />
      )}
    </>
  )
}

const TABS = ["boxes", "voice"] as const
const parseTab = parseOneOf(TABS)

export function BoxesPage() {
  const [tab, setTab] = useUrlParam<(typeof TABS)[number]>("tab", parseTab, "boxes")
  return (
    <div className="flex flex-1 flex-col gap-4 p-4 md:p-6">
      <Tabs value={tab ?? "boxes"} onValueChange={(value) => setTab(parseTab(value) ?? null)} className="gap-4">
        <TabsList>
          <TabsTrigger value="boxes">
            <GiftIcon />
            {boxesLabels.tabs.boxes}
          </TabsTrigger>
          <TabsTrigger value="voice">
            <MicIcon />
            {boxesLabels.tabs.voice}
          </TabsTrigger>
        </TabsList>
        <TabsContent value="boxes" className="flex flex-col gap-4">
          <BoxesTab />
        </TabsContent>
        <TabsContent value="voice">
          <VoiceMessagesPanel />
        </TabsContent>
      </Tabs>
    </div>
  )
}
