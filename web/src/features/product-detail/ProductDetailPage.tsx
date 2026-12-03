import { Navigate, useParams } from "react-router-dom"
import { Container } from "@/components/shared/Container"
import { Breadcrumb } from "@/components/shared/product-detail/Breadcrumb"
import { DetailSummary } from "@/components/shared/product-detail/DetailSummary"
import { ProductGallery } from "@/components/shared/product-detail/ProductGallery"
import { PurchasePanel } from "@/components/shared/product-detail/PurchasePanel"
import { RelatedProducts } from "@/components/shared/product-detail/RelatedProducts"
import { getRelatedProducts } from "@/components/shared/product-detail/related"
import { findBox } from "@/features/box-detail/data"
import { ROUTES } from "@/lib/routes"
import { PRODUCT_DETAILS } from "./data"

export function ProductDetailPage() {
  const { productId = "" } = useParams()
  const product = PRODUCT_DETAILS[productId]

  if (!product) {
    const target = findBox(productId) ? ROUTES.box(productId) : "/products"
    return <Navigate to={target} replace />
  }

  return (
    <Container className="flex flex-col gap-10 py-8 md:py-10">
      <Breadcrumb
        items={[
          { label: "الرئيسية", to: "/" },
          { label: "المنتجات", to: "/products" },
          { label: product.category.label, to: product.category.href },
          { label: product.shortName },
        ]}
      />

      <div className="grid items-start gap-8 lg:grid-cols-2 lg:gap-10">
        <DetailSummary item={product} className="order-2 lg:order-1">
          <PurchasePanel
            productId={product.id}
            price={product.price}
            unit={product.unit}
            channels={product.channels}
            note={`يحتاج المنتج إلى ${product.prepDays} أيام للتحضير. سنحدّد موعد وفترة التسليم المتاحة عند إتمام الطلب.`}
          />
        </DetailSummary>

        <div className="order-1 lg:order-2">
          <ProductGallery images={product.images} />
        </div>
      </div>

      <RelatedProducts
        title={`منتجات أخرى من ${product.grandma.name}`}
        products={getRelatedProducts(product.relatedIds)}
      />
    </Container>
  )
}