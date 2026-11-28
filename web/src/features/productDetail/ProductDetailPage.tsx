import { Link, Navigate, useParams } from "react-router-dom"
import { Star } from "lucide-react"
import { Container } from "@/components/shared/Container"
import { PRODUCTS } from "@/features/products/data"
import { ROUTES } from "@/lib/routes"
import { Breadcrumb } from "./components/Breadcrumb"
import { ProductGallery } from "./components/ProductGallery"
import { PurchasePanel } from "./components/PurchasePanel"
import { RelatedProducts } from "./components/RelatedProducts"
import { DETAIL_ONLY_PRODUCTS, formatPrice, PRODUCT_DETAILS } from "./data"

const PRODUCT_POOL = [...PRODUCTS, ...DETAIL_ONLY_PRODUCTS]

export function ProductDetailPage() {
  const { productId = "" } = useParams()
  const product = PRODUCT_DETAILS[productId]

  if (!product) return <Navigate to="/products" replace />

  const related = product.relatedIds
    .map((id) => PRODUCT_POOL.find((item) => item.id === id))
    .filter((item) => item !== undefined)

  return (
    <Container className="flex flex-col gap-10 py-8 md:py-10">
      <Breadcrumb
        items={[
          { label: "الرئيسية", to: "/" },
          { label: "المنتجات", to: "/products" },
          { label: product.category.label, to: product.category.href },
          { label: product.name.split(" ").slice(0, 2).join(" ") },
        ]}
      />

      {/* في RTL: التفاصيل (order-1) على اليمين والصور على اليسار؛ على الموبايل الصور أولاً */}
      <div className="grid items-start gap-8 lg:grid-cols-2 lg:gap-10">
        <section
          aria-labelledby="product-title"
          className="order-2 flex flex-col gap-4 lg:order-1"
        >
          <span className="self-start rounded-md bg-brand-sand px-3 py-1 text-sm font-bold text-brand-burgundy">
            {product.badge}
          </span>

          <h1
            id="product-title"
            className="text-4xl leading-none font-bold text-brand-ink"
          >
            {product.name}
          </h1>

          {/* Heading/H4: 24px bold، لون #39271E */}
          <div className="flex items-center gap-3">
            <img
              src={product.grandma.image}
              alt=""
              className="size-12 rounded-full object-cover"
            />
            <p className="text-2xl leading-none font-bold text-[#39271E]">
              من مطبخ{" "}
              <Link
                to={ROUTES.grandma(product.grandma.id)}
                className="hover:underline"
              >
                {product.grandma.name}
              </Link>
            </p>
          </div>

          <div
            role="img"
            aria-label={`التقييم ${product.rating.toFixed(1)} من 5، ${product.reviewsCount} تقييم`}
            className="flex items-center gap-2"
          >
            <span aria-hidden="true" className="flex gap-0.5">
              {Array.from({ length: 5 }, (_, i) => (
                <Star
                  key={i}
                  className="size-3.5 fill-brand-orange text-brand-orange"
                />
              ))}
            </span>
            <span
              aria-hidden="true"
              className="font-[Tahoma,sans-serif] text-base leading-7 font-bold text-[#23180D]"
            >
              {product.rating.toFixed(1)}
            </span>
            <span
              aria-hidden="true"
              className="text-base leading-none font-light text-[#767676]"
            >
              ({product.reviewsCount} تقييم)
            </span>
          </div>

          <p className="flex items-baseline gap-2">
            <span className="text-2xl leading-none font-normal text-brand-burgundy">
              {formatPrice(product.price)}
            </span>
            <span className="text-sm text-brand-ink/60">/ {product.unit}</span>
          </p>

          <p className="text-lg leading-7 font-light text-[#665547]">
            {product.description}
          </p>

          <ul className="flex flex-wrap gap-3">
            {product.facts.map((fact) => (
              <li
                key={fact.label}
                className="rounded-lg border border-brand-sand bg-white/60 px-4 py-2 text-xl leading-none font-normal text-brand-ink"
              >
                <span className="text-brand-olive">{fact.label}</span> :{" "}
                {fact.value}
              </li>
            ))}
          </ul>

          <PurchasePanel product={product} />
        </section>

        <div className="order-1 lg:order-2">
          <ProductGallery images={product.images} />
        </div>
      </div>

      <RelatedProducts
        title={`منتجات أخرى من ${product.grandma.name}`}
        products={related}
      />
    </Container>
  )
}