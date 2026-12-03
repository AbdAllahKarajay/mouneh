import { Link } from "react-router-dom"
import { Container } from "@/components/shared/Container"
import { ProductCard } from "@/components/shared/ProductCard"
import { SectionTitle } from "@/components/shared/SectionTitle"
import { StatusMessage } from "@/components/shared/StatusMessage"
import { useBestSellers } from "../api"

export function BestSellersSection() {
    const { data: products = [], isPending, isError, refetch } = useBestSellers()

    if (!isPending && !isError && products.length === 0) return null

    return (
        <section aria-labelledby="best-sellers-title">
        <Container className="max-w-[1404px]">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
                <SectionTitle id="best-sellers-title">الأكثر طلباً من عند التيتة</SectionTitle>
                <Link to="/products" className="text-2xl/none font-bold tracking-normal text-[#5c473e] hover:underline">
                    كل منتجات جدّاتنا
                </Link>
            </div>

            <div className="mt-6 xl:mt-[35px]">
            {isPending ? (
                <StatusMessage>جاري تحميل المنتجات...</StatusMessage>
            ) : isError ? (
                <StatusMessage onRetry={() => refetch()}>
                صار خطأ أثناء تحميل المنتجات.
                </StatusMessage>
            ) : (
                <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:min-h-[418px]">
                {products.map((product) => (
                    <li key={product.id}>
                    <ProductCard product={product} variant="home" />
                    </li>
                ))}
                </ul>
            )}
            </div>
        </Container>
        </section>
    )
}
