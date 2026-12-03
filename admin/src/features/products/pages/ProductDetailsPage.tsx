import { ArrowRightIcon, PencilIcon } from "lucide-react"
import { useState } from "react"
import { Link, useLocation, useParams } from "react-router-dom"

import { productEditPath, ROUTES } from "@/app/router/paths"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ProductAvailabilityBadge, ProductChannelsBadges, ProductStatusBadge } from "@/features/products/components/ProductDisplay"
import { ProductImages } from "@/features/products/components/ProductImages"
import { ProductStatusDialog } from "@/features/products/components/ProductStatusDialog"
import { useProduct, useProductPermissions } from "@/features/products/hooks/useProducts"
import { fulfillmentLabels, productLabels as L, statusActions } from "@/features/products/labels"
import type { ProductStatus } from "@/features/products/types/product.types"
import { DescriptionList } from "@/shared/components/description-list/DescriptionList"
import { ErrorState } from "@/shared/components/error-state/ErrorState"
import { LoadingState } from "@/shared/components/loading-state/LoadingState"
import { formatAmount } from "@/shared/lib/format/number"
import { parseId } from "@/shared/lib/url/param-parsers"

function ProductDetails({ id }: { id: string }) {
  const { search } = useLocation()
  const { canEdit, canPublish } = useProductPermissions()
  const query = useProduct(id)
  const [confirmStatus, setConfirmStatus] = useState<ProductStatus>()

  if (query.error) {
    return <ErrorState kind={query.error.kind} description={query.error.message} onRetry={query.refetch} isRetrying={query.isRetrying} />
  }
  const product = query.data
  if (!product) return <LoadingState />

  const statusAction = product.status === "active" ? "hidden" : "active"

  return (
    <>
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 space-y-2">
          <h1 className="text-xl font-semibold wrap-break-word md:text-2xl">{product.name}</h1>
          <div className="flex flex-wrap gap-2">
            <ProductStatusBadge status={product.status} />
            <ProductAvailabilityBadge availability={product.availability} />
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {canPublish && (
            <Button variant="outline" onClick={() => setConfirmStatus(statusAction)}>{statusActions[statusAction]}</Button>
          )}
          {canEdit && (
            <Button asChild>
              <Link to={{ pathname: productEditPath(product.id), search }}><PencilIcon />{L.edit}</Link>
            </Button>
          )}
        </div>
      </header>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>{L.basics}</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <DescriptionList columns={2} items={[
              { label: L.category, value: product.category.status === "hidden" ? L.hiddenCategory(product.category.name) : product.category.name },
              { label: L.grandma, value: product.grandma.name },
              { label: L.season, value: product.season?.name ?? L.noSeason },
              { label: L.salesChannels, value: <ProductChannelsBadges channels={product.channels} /> },
            ]} />
            <DescriptionList items={[
              { label: L.productDescription, value: <span className="whitespace-pre-wrap">{product.description || "—"}</span> },
              { label: L.storage, value: <span className="whitespace-pre-wrap">{product.storage_method || "—"}</span> },
            ]} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>{L.pricing}</CardTitle></CardHeader>
          <CardContent>
            <DescriptionList columns={2} items={[
              { label: L.price, value: formatAmount(product.price) },
              { label: L.unit, value: product.sale_unit },
              { label: L.stock, value: product.stock ?? "—" },
              { label: L.fulfillment, value: fulfillmentLabels[product.fulfillment_type] },
              { label: L.allowScheduling, value: product.allow_scheduling ? L.yes : L.no },
              { label: L.leadTime, value: product.lead_time_days, hidden: product.lead_time_days == null },
            ]} />
          </CardContent>
        </Card>
      </div>

      <ProductImages product={product} canEdit={canEdit} />
      {confirmStatus && canPublish && (
        <ProductStatusDialog product={product} status={confirmStatus} onClose={() => setConfirmStatus(undefined)} />
      )}
    </>
  )
}

export function ProductDetailsPage() {
  const { productId } = useParams()
  const { search } = useLocation()
  const id = parseId(productId ?? "")

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-4 p-4 md:p-6">
      <Button asChild variant="outline" size="sm" className="self-start">
        <Link to={{ pathname: ROUTES.products, search }}><ArrowRightIcon />{L.back}</Link>
      </Button>
      {id ? <ProductDetails key={id} id={id} /> : <ErrorState description={L.unavailableRecord} />}
    </div>
  )
}
