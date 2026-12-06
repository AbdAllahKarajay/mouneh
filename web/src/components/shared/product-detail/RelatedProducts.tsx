import { Link } from "react-router-dom"
import { ArrowLeft } from "lucide-react"
import {
  ProductCard,
  type ProductCardData,
} from "@/components/shared/ProductCard"

type RelatedProductsProps = {
    title: string
    products: readonly ProductCardData[]
}

export function RelatedProducts({ title, products }: RelatedProductsProps) {
    if (products.length === 0) return null

    return (
        <section aria-labelledby="related-title">
        <div className="flex flex-wrap items-end justify-between gap-3">
            <h2
            id="related-title"
            className="text-4xl leading-none font-bold text-[#39271E]"
            >
            {title}
            </h2>
            <Link
            to="/products"
            className="inline-flex items-center gap-1.5 text-sm text-brand-burgundy hover:underline"
            >
            عرض جميع المنتجات
            <ArrowLeft aria-hidden="true" className="size-3.5" />
            </Link>
        </div>

        <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product, index) => (
            <li key={product.id}>
                <ProductCard product={product} motionSlot={`related-${index}`} />
            </li>
            ))}
        </ul>
        </section>
    )
}
