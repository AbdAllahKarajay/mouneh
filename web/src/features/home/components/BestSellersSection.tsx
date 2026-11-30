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
        <Container>
            <SectionTitle id="best-sellers-title">
            الأكثر طلباً من عند التيتة
            </SectionTitle>

            <div className="mt-6">
            {isPending ? (
                <StatusMessage>جاري تحميل المنتجات...</StatusMessage>
            ) : isError ? (
                <StatusMessage onRetry={() => refetch()}>
                صار خطأ أثناء تحميل المنتجات.
                </StatusMessage>
            ) : (
                <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {products.map((product) => (
                    <li key={product.id}>
                    <ProductCard product={product} />
                    </li>
                ))}
                </ul>
            )}
            </div>
        </Container>
        </section>
    )
}