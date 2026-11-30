/**
 * @page TaxonomyPage
 * @feature taxonomy
 * @purpose Small sub-screen for categories (Active / Hidden) and seasons (name, start, end,
 *          computed status), with add / edit (concept §18; work split 2026-11-28).
 * @data useCategories / useSeasons → taxonomyApi.
 * @rules - Sub-page under «المنتجات» in the sidebar (concept §13: not a section of its own).
 *        - Route needs products.view or products.create_edit; add / edit buttons need
 *          products.create_edit. No delete (not in the Swagger, §12 Q10).
 *        - Linking a product / box / plan to a season or category happens in their own forms.
 * @uses DataTable, DataTableRowActions, StatusBadge, CategoryFormDialog, SeasonFormDialog, usePermission
 * @used-by part-b-routes.tsx (/admin/products/categories-seasons)
 * @spec concept.md §18 · swagger /admin/categories, /admin/seasons
 */
import { CalendarRangeIcon, PencilIcon, PlusIcon, TagsIcon } from "lucide-react"
import { useMemo, useState, type ReactNode } from "react"

import { PERMISSIONS } from "@/app/config/permissions-config"
import { Button } from "@/components/ui/button"
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { CategoryFormDialog, SeasonFormDialog } from "@/features/taxonomy/components/TaxonomyFormDialogs"
import { TAXONOMY_PAGE_SIZE, useCategories, useSeasons } from "@/features/taxonomy/hooks/useTaxonomy"
import { categoryStatusLabels, seasonStatusLabels, taxonomyLabels } from "@/features/taxonomy/labels"
import type { Category, Season, SeasonStatus } from "@/features/taxonomy/types/taxonomy.types"
import { DataTable } from "@/shared/components/data-table/DataTable"
import { DataTableRowActions } from "@/shared/components/data-table/DataTableRowActions"
import { createDataTableColumnHelper } from "@/shared/components/data-table/data-table-features"
import { StatusBadge, type StatusTone } from "@/shared/components/status-badge/StatusBadge"
import { usePermission } from "@/shared/hooks/usePermission"
import { formatDate } from "@/shared/lib/format/date"

const C = taxonomyLabels.categories
const S = taxonomyLabels.seasons
const categoryCol = createDataTableColumnHelper<Category>()
const seasonCol = createDataTableColumnHelper<Season>()
const seasonTones: Record<SeasonStatus, StatusTone> = { upcoming: "info", active: "success", ended: "neutral" }

type Dialog = { kind: "category"; item: Category | null } | { kind: "season"; item: Season | null } | null

function ListCard({ title, icon, action, children }: { title: string; icon: ReactNode; action?: ReactNode; children: ReactNode }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          {icon}
          {title}
        </CardTitle>
        {action && <CardAction>{action}</CardAction>}
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  )
}

export function TaxonomyPage() {
  const { can } = usePermission()
  const canEdit = can(PERMISSIONS.productsCreateEdit)
  const categories = useCategories()
  const seasons = useSeasons()
  const [dialog, setDialog] = useState<Dialog>(null)

  const categoryColumns = useMemo(
    () =>
      categoryCol.columns([
        categoryCol.accessor("name", { header: C.name, enableSorting: false }),
        categoryCol.accessor("status", {
          header: C.status,
          enableSorting: false,
          cell: ({ getValue }) => (
            <StatusBadge label={categoryStatusLabels[getValue()]} tone={getValue() === "active" ? "success" : "neutral"} />
          ),
        }),
        categoryCol.accessor("allows_shipping", {
          header: C.shipping,
          enableSorting: false,
          cell: ({ getValue }) => (getValue() ? taxonomyLabels.yes : taxonomyLabels.no),
        }),
        ...(canEdit
          ? [
              categoryCol.display({
                id: "actions",
                header: () => <span className="sr-only">{taxonomyLabels.actions}</span>,
                cell: ({ row }) => (
                  <DataTableRowActions
                    actions={[{ label: C.edit, icon: PencilIcon, onSelect: () => setDialog({ kind: "category", item: row.original }) }]}
                  />
                ),
              }),
            ]
          : []),
      ]),
    [canEdit]
  )

  const seasonColumns = useMemo(
    () =>
      seasonCol.columns([
        seasonCol.accessor("name", { header: S.name, enableSorting: false }),
        seasonCol.accessor("start_date", {
          header: S.startDate,
          enableSorting: false,
          cell: ({ getValue }) => <span className="whitespace-nowrap">{formatDate(getValue())}</span>,
        }),
        seasonCol.accessor("end_date", {
          header: S.endDate,
          enableSorting: false,
          cell: ({ getValue }) => <span className="whitespace-nowrap">{formatDate(getValue())}</span>,
        }),
        seasonCol.accessor("status", {
          header: S.status,
          enableSorting: false,
          cell: ({ getValue }) => <StatusBadge label={seasonStatusLabels[getValue()]} tone={seasonTones[getValue()]} />,
        }),
        ...(canEdit
          ? [
              seasonCol.display({
                id: "actions",
                header: () => <span className="sr-only">{taxonomyLabels.actions}</span>,
                cell: ({ row }) => (
                  <DataTableRowActions
                    actions={[{ label: S.edit, icon: PencilIcon, onSelect: () => setDialog({ kind: "season", item: row.original }) }]}
                  />
                ),
              }),
            ]
          : []),
      ]),
    [canEdit]
  )

  const addButton = (label: string, onClick: () => void) =>
    canEdit ? (
      <Button size="sm" onClick={onClick}>
        <PlusIcon />
        {label}
      </Button>
    ) : undefined

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 md:p-6">
      <p className="text-sm text-muted-foreground">{taxonomyLabels.linkingNote}</p>
      <div className="grid gap-4 xl:grid-cols-2">
        <ListCard
          title={C.title}
          icon={<TagsIcon className="size-4 text-primary" aria-hidden="true" />}
          action={addButton(C.add, () => setDialog({ kind: "category", item: null }))}
        >
          <DataTable
            columns={categoryColumns}
            data={categories.rows}
            getRowId={(category) => category.id}
            isLoading={categories.isLoading && !categories.data}
            error={categories.error ? { description: categories.error.message } : null}
            onRetry={categories.refetch}
            isRetrying={categories.isRetrying}
            emptyIcon={TagsIcon}
            emptyTitle={C.empty}
            pagination={
              categories.total > TAXONOMY_PAGE_SIZE
                ? { page: categories.page, pageSize: TAXONOMY_PAGE_SIZE, total: categories.total, onPageChange: categories.setPage }
                : undefined
            }
          />
        </ListCard>
        <ListCard
          title={S.title}
          icon={<CalendarRangeIcon className="size-4 text-primary" aria-hidden="true" />}
          action={addButton(S.add, () => setDialog({ kind: "season", item: null }))}
        >
          <DataTable
            columns={seasonColumns}
            data={seasons.rows}
            getRowId={(season) => season.id}
            isLoading={seasons.isLoading && !seasons.data}
            error={seasons.error ? { description: seasons.error.message } : null}
            onRetry={seasons.refetch}
            isRetrying={seasons.isRetrying}
            emptyIcon={CalendarRangeIcon}
            emptyTitle={S.empty}
            pagination={
              seasons.total > TAXONOMY_PAGE_SIZE
                ? { page: seasons.page, pageSize: TAXONOMY_PAGE_SIZE, total: seasons.total, onPageChange: seasons.setPage }
                : undefined
            }
          />
        </ListCard>
      </div>

      {dialog?.kind === "category" && (
        <CategoryFormDialog item={dialog.item} onClose={() => setDialog(null)} onSaved={categories.refetch} />
      )}
      {dialog?.kind === "season" && (
        <SeasonFormDialog item={dialog.item} onClose={() => setDialog(null)} onSaved={seasons.refetch} />
      )}
    </div>
  )
}
