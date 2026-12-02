import { Container } from "@/components/shared/Container"
import { SectionTitle } from "@/components/shared/SectionTitle"
import { CATEGORIES } from "../data"
import { CategoryCard } from "./CategoryCard"

export function CategoriesSection() {
    return (
        <section aria-labelledby="categories-title">
        <Container className="max-w-[1423px]">
            <SectionTitle id="categories-title" className="text-right xl:leading-10">
            شو عبالك من إيدين التيتة
            </SectionTitle>

            <ul className="mt-6 grid gap-4 md:grid-cols-3 xl:mt-[35px]">
            {CATEGORIES.map((category) => (
                <li key={category.id}>
                <CategoryCard category={category} />
                </li>
            ))}
            </ul>
        </Container>
        </section>
    )
}
