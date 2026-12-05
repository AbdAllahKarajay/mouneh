import { Container } from "@/components/shared/Container"
import { SectionTitle } from "@/components/shared/SectionTitle"
import { StatusMessage } from "@/components/shared/StatusMessage"
import { useCategories } from "@/features/products/catalog-api"
import { CATEGORIES } from "../data"
import { CategoryCard } from "./CategoryCard"

export function CategoriesSection() {
    const categories = useCategories()
    const active = categories.data?.filter(({ status }) => status === "active") ?? []
    const selected = new Set<string>()
    const featured = CATEGORIES.flatMap((card) => {
        const category = active.find(({ name }) => name === card.title) ??
            active.find(({ id, name }) => !selected.has(id) && !CATEGORIES.some(({ title }) => title === name))
        if (!category || selected.has(category.id)) return []
        selected.add(category.id)
        return [{ ...card, id: category.id, title: category.name, description: card.title === category.name ? card.description : "", href: "/products?category=" + encodeURIComponent(category.id) }]
    })

    return (
        <section aria-labelledby="categories-title">
        <Container className="max-w-[1423px]">
            <SectionTitle id="categories-title" className="max-sm:text-xl/6 max-sm:font-bold">
            شو عبالك من إيدين التيتة
            </SectionTitle>

            {categories.isPending || categories.isError || featured.length === 0 ? (
                <div className="mt-6 xl:mt-[35px]">
                    <StatusMessage onRetry={categories.isError ? () => void categories.refetch() : undefined}>
                        {categories.isPending ? "جاري تحميل التصنيفات..." : categories.isError ? "تعذّر تحميل التصنيفات." : "لا توجد تصنيفات مميّزة متاحة."}
                    </StatusMessage>
                </div>
            ) : <ul className="mt-6 grid gap-4 max-sm:mt-4 max-sm:gap-3 md:grid-cols-3 xl:mt-[35px]">
            {featured.map((category) => (
                <li key={category.id}>
                <CategoryCard category={category} />
                </li>
            ))}
            </ul>}
        </Container>
        </section>
    )
}
