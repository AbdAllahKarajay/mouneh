import { Navigate, useParams } from "react-router-dom"
import { Container } from "@/components/shared/Container"
import { Breadcrumb } from "@/components/shared/product-detail/Breadcrumb"
import { DetailSummary } from "@/components/shared/product-detail/DetailSummary"
import { ProductGallery } from "@/components/shared/product-detail/ProductGallery"
import { PurchasePanel } from "@/components/shared/product-detail/PurchasePanel"
import { RelatedProducts } from "@/components/shared/product-detail/RelatedProducts"
import { getRelatedProducts } from "@/components/shared/product-detail/related"
import { BoxContents } from "./components/BoxContents"
import { BoxFacts } from "./components/BoxFacts"
import { findBox } from "./data"

export function BoxDetailPage() {
  const { boxId = "" } = useParams()
  const box = findBox(boxId)

  if (!box) return <Navigate to="/products" replace />

  return (
    <Container className="flex max-w-[1440px] flex-col gap-10 py-8 md:py-10">
      <Breadcrumb
        items={[
          { label: "الرئيسية", to: "/" },
          { label: "المنتجات", to: "/products" },
          { label: box.category.label, to: box.category.href },
          { label: box.shortName },
        ]}
      />

      <div className="grid items-start gap-8 lg:grid-cols-[367fr_423fr] lg:gap-x-11 lg:gap-y-6">
        <DetailSummary
          item={box}
          facts={<BoxFacts facts={box.facts} />}
          className="order-2 lg:col-start-1 lg:row-start-1 lg:row-span-2"
        >
          <PurchasePanel
            productId={box.id}
            price={box.price}
            unit={box.unit}
            channels={box.channels}
            hideUnavailable
          />
        </DetailSummary>

        <div className="order-1 lg:col-start-2 lg:row-start-1">
          <ProductGallery images={box.images} layout="box" />
        </div>

        <div className="order-3 lg:col-start-2 lg:row-start-2">
          <BoxContents items={box.contents} />
        </div>
      </div>

      <RelatedProducts
        title={`منتجات أخرى من ${box.grandma.name}`}
        products={getRelatedProducts(box.relatedIds)}
      />
    </Container>
  )
}
