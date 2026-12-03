import { Container } from "@/components/shared/Container"
import { ProductCard } from "@/components/shared/ProductCard"
import { Button } from "@/components/ui/button"
import { useSearchParams } from "react-router-dom"
import { ProductFilters } from "./components/ProductFilters"
import { SearchField } from "@/components/shared/SearchField"
import { ProductsBanner } from "./components/ProductsBanner"
import { useProductFilters } from "./useProductFilters"

const messageClass =
  "rounded-2xl border border-brand-sand bg-white/60 p-10 text-center text-brand-ink/70"

export function ProductsPage() {
  const [params] = useSearchParams()
  return <ProductsCatalog key={params.toString()} shipping={params.get("channel") === "shipping"} />
}

function ProductsCatalog({ shipping }: { shipping: boolean }) {
  const {
    draft, query, setQuery, products, categoryOptions, seasonOptions, grandmaOptions, categories, seasons, grandmas,
    isPending, isError, refetch,
    updateDraft, apply, reset,
  } = useProductFilters()

  return (
    <Container className="flex max-w-341.5 flex-col gap-6 py-8 md:py-10">
      <ProductsBanner />
      <SearchField value={query} onChange={setQuery} label="بحث عن منتج أو اسم تيتة"
        placeholder="دوّر على منتج أو اسم تيتة..." placeholderColor="gray" className="mx-auto" />

      <div className="grid items-start gap-6 lg:grid-cols-[268px_minmax(0,1fr)]">
        <ProductFilters
          value={draft}
          onChange={updateDraft}
          onApply={apply}
          onReset={reset}
          categoryOptions={categoryOptions}
          seasonOptions={seasonOptions}
          grandmaOptions={grandmaOptions}
          categoryStatus={categories.status}
          seasonStatus={seasons.status}
          grandmaStatus={grandmas.status}
          onRetryCategories={() => void categories.refetch()}
          onRetrySeasons={() => void seasons.refetch()}
          onRetryGrandmas={() => void grandmas.refetch()}
        />

        <section aria-label="قائمة المنتجات">
          {isPending ? (
            <p role="status" className={messageClass}>جاري تحميل المنتجات...</p>
          ) : isError ? (
            <div role="alert" className={messageClass}>
              <p>صار خطأ أثناء تحميل المنتجات.</p>
              <Button type="button" onClick={() => refetch()} className="mt-4">
                جرّب مرة ثانية
              </Button>
            </div>
          ) : products.length === 0 ? (
            <p role="status" className={messageClass}>
              ما لقينا منتجات مطابقة. جرّب تغيّر البحث أو الفلاتر.
            </p>
          ) : (
            <>
              <p role="status" className="sr-only">{products.length} منتج</p>
              <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {products.map((product) => (
                  <li key={product.id}>
                    <ProductCard product={product} variant="catalog" channel={shipping ? "shipping" : "regular"} />
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
      </div>
    </Container>
  )
}
