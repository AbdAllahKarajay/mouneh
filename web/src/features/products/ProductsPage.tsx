import { Container } from "@/components/shared/Container"
import { ProductCard } from "@/components/shared/ProductCard"
import { Button } from "@/components/ui/button"
import { ProductFilters } from "./components/ProductFilters"
import { ProductSearch } from "./components/ProductSearch"
import { ProductsBanner } from "./components/ProductsBanner"
import { useProductFilters } from "./useProductFilters"

const messageClass =
  "rounded-2xl border border-brand-sand bg-white/60 p-10 text-center text-brand-ink/70"

export function ProductsPage() {
  const {
    draft, query, setQuery, products,
    isPending, isError, refetch,
    updateDraft, apply, reset,
  } = useProductFilters()

  return (
    <Container className="flex max-w-341.5 flex-col gap-6 py-8 md:py-10">
      <ProductsBanner />
      <ProductSearch value={query} onChange={setQuery} />

      <div className="grid items-start gap-6 lg:grid-cols-[268px_minmax(0,1fr)]">
        <ProductFilters
          value={draft}
          onChange={updateDraft}
          onApply={apply}
          onReset={reset}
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
                    <ProductCard product={product} variant="catalog" />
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
