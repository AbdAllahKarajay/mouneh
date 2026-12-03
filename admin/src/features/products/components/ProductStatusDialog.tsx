import { useChangeProductStatus } from "@/features/products/hooks/useProducts"
import { productLabels as L, statusActions } from "@/features/products/labels"
import type { Product, ProductStatus } from "@/features/products/types/product.types"
import { ConfirmDialog } from "@/shared/components/confirm-dialog/ConfirmDialog"

export function ProductStatusDialog({ product, status, onClose }: {
  product: Product
  status: ProductStatus
  onClose: () => void
}) {
  const change = useChangeProductStatus()
  return (
    <ConfirmDialog
      open
      onOpenChange={(open) => !open && onClose()}
      title={statusActions[status]}
      description={L.statusConfirm(product.name, status)}
      confirmLabel={statusActions[status]}
      destructive={status === "hidden"}
      onConfirm={async () => { await change.run({ id: product.id, status }) }}
    />
  )
}
