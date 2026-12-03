import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { GrandmaFormDialog } from "@/features/grandmas/components/GrandmaFormDialog"
import { GrandmaOfMonthBadge, GrandmaPhoto, GrandmaStatusBadge } from "@/features/grandmas/components/GrandmaIdentity"
import { useGrandma } from "@/features/grandmas/hooks/useGrandmas"
import { grandmasLabels as L } from "@/features/grandmas/labels"
import { DescriptionList } from "@/shared/components/description-list/DescriptionList"
import { ErrorState } from "@/shared/components/error-state/ErrorState"
import { LoadingState } from "@/shared/components/loading-state/LoadingState"
import { formatAmount } from "@/shared/lib/format/number"

export function GrandmaRecordDialog({
  id,
  edit,
  canChangeStatus,
  onClose,
}: {
  id: string
  edit: boolean
  canChangeStatus: boolean
  onClose: () => void
}) {
  const query = useGrandma(id, edit)
  const grandma = query.error ? undefined : query.data

  if (edit && grandma) {
    return <GrandmaFormDialog grandma={grandma} canChangeStatus={canChangeStatus} onClose={onClose} />
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-lg">
        <DialogHeader className="pe-8">
          <DialogTitle>{edit ? L.edit : L.details}</DialogTitle>
          <DialogDescription>{L.detailsDescription}</DialogDescription>
        </DialogHeader>
        {query.error ? (
          <ErrorState
            kind={query.error.kind}
            description={query.error.message}
            onRetry={query.refetch}
            isRetrying={query.isRetrying}
            bordered={false}
          />
        ) : grandma ? (
          <>
            <div className="flex items-center gap-3">
              <GrandmaPhoto url={grandma.image_url} large />
              <div className="min-w-0 space-y-2">
                <h3 className="text-base font-semibold wrap-break-word">{grandma.name}</h3>
                <div className="flex flex-wrap gap-2">
                  <GrandmaStatusBadge status={grandma.status} />
                  {grandma.is_grandma_of_month && <GrandmaOfMonthBadge />}
                </div>
              </div>
            </div>
            <DescriptionList
              items={[
                { label: L.bio, value: <span className="whitespace-pre-wrap">{grandma.bio || "—"}</span> },
                { label: L.story, value: <span className="whitespace-pre-wrap">{grandma.story || "—"}</span> },
              ]}
            />
            <DescriptionList
              columns={2}
              items={[
                { label: L.phone, value: <bdi>{grandma.admin_phone || "—"}</bdi> },
                { label: L.productsCount, value: formatAmount(grandma.products_count), hidden: grandma.products_count == null },
                { label: L.from, value: <bdi>{grandma.order_hours_from?.slice(0, 5) || "—"}</bdi> },
                { label: L.to, value: <bdi>{grandma.order_hours_to?.slice(0, 5) || "—"}</bdi> },
              ]}
            />
          </>
        ) : (
          <LoadingState />
        )}
      </DialogContent>
    </Dialog>
  )
}
