import { useMemo, useState } from "react"
import { Container } from "@/components/shared/Container"
import { GrandmaProfileCard } from "./components/GrandmaProfileCard"
import { GrandmaSearch } from "./components/GrandmaSearch"
import { GrandmasBanner } from "./components/GrandmasBanner"
import { GRANDMAS_LIST } from "./data"

export function GrandmasPage() {
  const [query, setQuery] = useState("")

  const grandmas = useMemo(() => {
    const q = query.trim()
    return q ? GRANDMAS_LIST.filter((g) => g.name.includes(q)) : GRANDMAS_LIST
  }, [query])

  return (
    <div className="flex flex-col gap-8 py-8 md:py-10">
      <Container className="max-w-[1391px]">
        <GrandmasBanner />
      </Container>

      <Container>
        <section
          aria-labelledby="grandmas-list-title"
          className="flex flex-col gap-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2
              id="grandmas-list-title"
              className="text-[21.2px] leading-none font-bold text-brand-ink"
            >
              تعرّفوا على جداتنا
            </h2>
            <GrandmaSearch value={query} onChange={setQuery} />
          </div>

          <p role="status" className="sr-only">
            {grandmas.length} جدة
          </p>

          {grandmas.length === 0 ? (
            <p className="rounded-2xl border border-brand-sand bg-white/60 p-10 text-center text-brand-ink/70">
              ما لقينا جدة بهذا الاسم. جرّب تغيّر البحث.
            </p>
          ) : (
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {grandmas.map((grandma) => (
                <li key={grandma.id}>
                  <GrandmaProfileCard grandma={grandma} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </Container>
    </div>
  )
}
