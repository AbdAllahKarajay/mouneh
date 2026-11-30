import { Container } from "@/components/shared/Container"
import { SectionTitle } from "@/components/shared/SectionTitle"
import { StatusMessage } from "@/components/shared/StatusMessage"
import { useHomeGrandmas } from "../api"
import { GrandmaCard } from "./GrandmaCard"
import { GrandmaOfTheMonth } from "./GrandmaOfTheMonth"

export function GrandmasSection() {
    const { data: grandmas = [], isPending, isError, refetch } = useHomeGrandmas()

    if (!isPending && !isError && grandmas.length === 0) return null

    return (
        <section aria-labelledby="grandmas-title">
        <Container>
            <SectionTitle id="grandmas-title">جدّاتنا</SectionTitle>

            <div className="mt-6">
            {isPending ? (
                <StatusMessage>جاري تحميل الجدّات...</StatusMessage>
            ) : isError ? (
                <StatusMessage onRetry={() => refetch()}>
                صار خطأ أثناء تحميل الجدّات.
                </StatusMessage>
            ) : (
                <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {grandmas.map((grandma) => (
                    <li key={grandma.id}>
                    <GrandmaCard grandma={grandma} />
                    </li>
                ))}
                </ul>
            )}
            </div>

            <GrandmaOfTheMonth />
        </Container>
        </section>
    )
}