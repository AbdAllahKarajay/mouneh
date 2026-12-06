import { Link } from "react-router-dom"
import { Container } from "@/components/shared/Container"
import { SectionTitle } from "@/components/shared/SectionTitle"
import { StatusMessage } from "@/components/shared/StatusMessage"
import { ROUTES } from "@/lib/routes"
import { useSeasonBoxes } from "../api"
import { BoxCard } from "./BoxCard"

export function SeasonBoxesSection() {
    const { data: boxes = [], isPending, isError, refetch } = useSeasonBoxes()

    if (!isPending && !isError && boxes.length === 0) return null

    return (
        <section aria-labelledby="season-boxes-title">
        <Container className="max-w-[1356px]">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
                <SectionTitle id="season-boxes-title" className="max-sm:text-xl/6 max-sm:font-bold">صناديق الموسم</SectionTitle>
                <Link to={ROUTES.boxes} className="text-2xl/none font-light tracking-normal text-[#5c473e] hover:underline max-sm:text-xs/none max-sm:font-normal max-sm:text-brand-burgundy xl:me-3">
                    عرض جميع الصناديق
                </Link>
            </div>

            <div className="mt-6 max-sm:mt-4 xl:mt-[35px]">
            {isPending ? (
                <StatusMessage>جاري تحميل الصناديق...</StatusMessage>
            ) : isError ? (
                <StatusMessage onRetry={() => refetch()}>
                صار خطأ أثناء تحميل الصناديق.
                </StatusMessage>
            ) : (
                <ul className="grid grid-cols-2 gap-5 max-sm:gap-x-3 max-sm:gap-y-4 lg:grid-cols-4 xl:min-h-[396px]">
                {boxes.map((box, index) => (
                    <li key={box.id}>
                    <BoxCard box={box} motionSlot={`season-boxes-${index}`} />
                    </li>
                ))}
                </ul>
            )}
            </div>
        </Container>
        </section>
    )
}
