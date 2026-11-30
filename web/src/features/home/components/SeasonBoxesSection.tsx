import { Container } from "@/components/shared/Container"
import { SectionTitle } from "@/components/shared/SectionTitle"
import { StatusMessage } from "@/components/shared/StatusMessage"
import { useSeasonBoxes } from "../api"
import { BoxCard } from "./BoxCard"

export function SeasonBoxesSection() {
    const { data: boxes = [], isPending, isError, refetch } = useSeasonBoxes()

    if (!isPending && !isError && boxes.length === 0) return null

    return (
        <section aria-labelledby="season-boxes-title">
        <Container>
            <SectionTitle
            id="season-boxes-title"
            className="text-brand-burgundy"
            >
            صناديق الموسم
            </SectionTitle>

            <div className="mt-6">
            {isPending ? (
                <StatusMessage>جاري تحميل الصناديق...</StatusMessage>
            ) : isError ? (
                <StatusMessage onRetry={() => refetch()}>
                صار خطأ أثناء تحميل الصناديق.
                </StatusMessage>
            ) : (
                <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {boxes.map((box) => (
                    <li key={box.id}>
                    <BoxCard box={box} />
                    </li>
                ))}
                </ul>
            )}
            </div>
        </Container>
        </section>
    )
}