import { useId, useRef, useState, useSyncExternalStore, type ComponentProps } from "react"
import { Funnel, X } from "lucide-react"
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

// Tailwind's lg breakpoint is where the catalog switches to the desktop sidebar.
const desktopQuery = "(min-width: 64rem)"

function subscribeToDesktop(onChange: () => void) {
  const media = window.matchMedia(desktopQuery)
  media.addEventListener("change", onChange)
  return () => media.removeEventListener("change", onChange)
}

function isDesktopViewport() {
  return window.matchMedia(desktopQuery).matches
}

export function ProductsPage() {
  const [params] = useSearchParams()
  return <ProductsCatalog key={params.toString()} shipping={params.get("channel") === "shipping"} />
}

function ProductsCatalog({ shipping }: { shipping: boolean }) {
  const isDesktop = useSyncExternalStore(subscribeToDesktop, isDesktopViewport)
  const {
    draft, search, products, categoryOptions, seasonOptions, grandmaOptions, categories, seasons, grandmas,
    isPending, isError, refetch, pageEnd, total,
    updateDraft, apply, reset,
  } = useProductFilters()

  const filterProps = {
    value: draft,
    onChange: updateDraft,
    onApply: apply,
    onReset: reset,
    categoryOptions,
    seasonOptions,
    grandmaOptions,
    categoryStatus: categories.status,
    seasonStatus: seasons.status,
    grandmaStatus: grandmas.status,
    onRetryCategories: () => void categories.refetch(),
    onRetrySeasons: () => void seasons.refetch(),
    onRetryGrandmas: () => void grandmas.retry(),
  }

  return (
    <Container className="flex max-w-341.5 flex-col gap-6 py-8 md:py-10">
      <ProductsBanner />
      <SearchField value={search.value} onChange={search.setValue} onSearch={search.submit} label="بحث عن منتج أو اسم تيتة"
        placeholder="دوّر على منتج أو اسم تيتة..." placeholderColor="gray" className="mx-auto" />

      <div className="grid items-start gap-6 lg:grid-cols-[268px_minmax(0,1fr)]">
        {isDesktop ? <ProductFilters {...filterProps} /> : <MobileFilters {...filterProps} />}

        <section aria-label="قائمة المنتجات" className="min-w-0">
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
              <p role="status" className="sr-only">{total} منتج</p>
              <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {products.map((product, index) => (
                  <li key={product.id} ref={index === products.length - 1 ? pageEnd : undefined}>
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

function MobileFilters({ onApply, ...filters }: ComponentProps<typeof ProductFilters>) {
  const [open, setOpen] = useState(false)
  const panelId = useId()
  const triggerRef = useRef<HTMLButtonElement>(null)

  function close() {
    triggerRef.current?.focus({ preventScroll: true })
    setOpen(false)
  }

  return (
    <div
      className="grid min-w-0 justify-items-center"
      onKeyDown={(event) => {
        if (
          open && event.key === "Escape" && !event.defaultPrevented &&
          event.target instanceof Node && event.currentTarget.contains(event.target)
        ) {
          event.preventDefault()
          close()
        }
      }}
    >
      <Button
        ref={triggerRef}
        type="button"
        variant="outline"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
        className="w-fit border-brand-sand bg-brand-cream text-brand-burgundy"
      >
        <Funnel aria-hidden="true" />
        الفلاتر
      </Button>
      <div
        id={panelId}
        inert={!open}
        data-state={open ? "open" : "closed"}
        className="grid w-full grid-rows-[0fr] overflow-hidden opacity-0 transition-[grid-template-rows,opacity] duration-[450ms] ease-[cubic-bezier(0.4,0,0.2,1)] data-[state=open]:grid-rows-[1fr] data-[state=open]:opacity-100 motion-reduce:transition-none"
      >
        <div className="min-h-0">
          <div className="flex flex-col gap-2 pt-3">
            <Button type="button" variant="ghost" size="icon-sm" className="shrink-0 self-end" aria-label="إغلاق الفلاتر" onClick={close}>
              <X aria-hidden="true" />
            </Button>
            <ProductFilters
              {...filters}
              onApply={() => {
                onApply()
                close()
              }}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
