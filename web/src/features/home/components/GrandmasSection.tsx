import { Link } from "react-router-dom"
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
        <Container className="max-w-[1376px]">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
                <SectionTitle id="grandmas-title">جدّاتنا</SectionTitle>
                <Link to="/grandmas" className="text-2xl/none font-light tracking-normal text-[#5c473e] hover:underline">
                    تعرّف على جداتنا
                </Link>
            </div>

            <div className="mt-6 xl:mt-[35px]">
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
