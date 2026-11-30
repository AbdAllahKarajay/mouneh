import { useState } from "react"
import { Search } from "lucide-react"
import { ProductCard } from "@/components/shared/ProductCard"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { ProductCategory } from "@/features/products/types"
import { cn } from "@/lib/utils"
import { useGrandmaProducts } from "../api"
import { PRODUCT_TABS } from "../data"

type GrandmaProductsProps = {
  grandmaId: string
}

export function GrandmaProducts({ grandmaId }: GrandmaProductsProps) {
  const [category, setCategory] = useState<ProductCategory>("cooked")
  const [query, setQuery] = useState("")
  const {
    data: products = [],
    isPending,
    isError,
    refetch,
  } = useGrandmaProducts(grandmaId, category, query)

  return (
    <section aria-label="منتجات الجدة" className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-4">
        <div role="group" aria-label="تصنيف المنتجات" className="flex gap-3">
          {PRODUCT_TABS.map((tab) => {
            const selected = tab.id === category
            return (
              <button
                key={tab.id}
                type="button"
                aria-pressed={selected}
                onClick={() => setCategory(tab.id)}
                className={cn(
                  "h-14 min-w-34.25 cursor-pointer rounded-full px-8 text-xl leading-none font-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-brand-burgundy/50",
                  selected
                    ? "bg-brand-burgundy text-white"
                    : "bg-brand-sand text-brand-ink hover:bg-[#e6d5bb]"
                )}
              >
                {tab.label}
              </button>
            )
          })}
        </div>

        <form
          role="search"
          onSubmit={(event) => event.preventDefault()}
          className="flex h-14 min-w-60 flex-1 items-center gap-2 rounded-xl border border-brand-sand bg-white p-1.5 focus-within:ring-2 focus-within:ring-brand-burgundy/30"
        >
          <Input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="دوّر على منتجك يلي بتحبو..."
            aria-label="بحث عن منتج"
            className="h-full border-0 bg-transparent shadow-none focus-visible:border-transparent focus-visible:ring-0 dark:bg-transparent"
          />
          <Button
            type="submit"
            size="icon"
            aria-label="بحث"
            className="size-10 shrink-0 cursor-pointer rounded-lg"
          >
            <Search className="size-4" />
          </Button>
        </form>
      </div>

    {isPending ? (
            <p role="status" className="rounded-2xl border border-brand-sand bg-white/60 p-10 text-center text-brand-ink/70">
            جاري تحميل المنتجات...
            </p>
        ) : isError ? (
            <div role="alert" className="rounded-2xl border border-brand-sand bg-white/60 p-10 text-center text-brand-ink/70">
            <p>صار خطأ أثناء تحميل المنتجات.</p>
            <Button type="button" onClick={() => refetch()} className="mt-4">
                جرّب مرة ثانية
            </Button>
            </div>
        ) : products.length === 0 ? (
            <p role="status" className="rounded-2xl border border-brand-sand bg-white/60 p-10 text-center text-brand-ink/70">
            ما لقينا منتجات مطابقة. جرّب تغيّر التصنيف أو البحث.
            </p>
        ) : (
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product) => (
                <li key={product.id}>
                <ProductCard product={product} />
                </li>
            ))}
        </ul>
      )}
    </section>
  )
}