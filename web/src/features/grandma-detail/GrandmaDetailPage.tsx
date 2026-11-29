import { Navigate, useParams } from "react-router-dom"
import { Container } from "@/components/shared/Container"
import { GrandmaProducts } from "./components/GrandmaProducts"
import { GrandmaProfileHero } from "./components/GrandmaProfileHero"
import { findGrandmaDetail } from "./data"

export function GrandmaDetailPage() {
  const { grandmaId = "" } = useParams()
  const grandma = findGrandmaDetail(grandmaId)

  if (!grandma) return <Navigate to="/grandmas" replace />

  return (
    <Container className="flex flex-col gap-8 py-8 md:py-10">
      <GrandmaProfileHero grandma={grandma} />
      <GrandmaProducts />
    </Container>
  )
}