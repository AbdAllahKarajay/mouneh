import { useState } from "react"
import { Package, Truck, Volume2 } from "lucide-react"
import { Container } from "@/components/shared/Container"
import { ProductCard } from "@/components/shared/ProductCard"
import { Button } from "@/components/ui/button"
import { useDebouncedSearch } from "@/shared/lib/useDebouncedSearch"
import { useProducts } from "@/features/products/api"
import { useCategories } from "@/features/products/catalog-api"
import { SearchField, productDiscoveryPlaceholder } from "@/components/shared/SearchField"
import { CATEGORY_LINK_NAMES } from "@/features/products/data"
import { ASSETS } from "@/lib/assets"
import { cn } from "@/lib/utils"
import { ShippingDestination } from "./ShippingDestination"

const benefits = [
  { label: "تغليف محكم وآمن", icon: Package, className: "w-[165px] bg-brand-orange/15 text-brand-orange" },
  { label: "حكاية بصوت جدّتنا", icon: Volume2, className: "w-[154px] bg-brand-olive/15 text-brand-olive" },
  { label: "شحن للبلدان", icon: Truck, className: "w-[122px] bg-brand-burgundy/15 text-brand-burgundy" },
]

const catalogTabs = [
  { id: "cooked", label: "طبخات" },
  { id: "mouneh", label: "مونة" },
  { id: "boxes", label: "صناديق" },
] as const

export function ShippingPage() {
  const search = useDebouncedSearch()
  const [tab, setTab] = useState<(typeof catalogTabs)[number]["id"]>()
  const categoryName = tab && tab !== "boxes" ? CATEGORY_LINK_NAMES[tab] : undefined
  const categories = useCategories()
  const category = categories.data?.find(({ name }) => name === categoryName)
  const products = useProducts(
    { category: category?.id ?? "all", grandmaId: "all", seasonId: "all", availability: [] },
    search.term,
    { enabled: !categoryName || Boolean(category), channel: "shipping", isBox: tab ? tab === "boxes" : undefined },
  )
  const waitingForCategory = Boolean(categoryName && !category)
  const result = waitingForCategory ? categories : products
  const items = waitingForCategory ? [] : products.data ?? []
  const loadingInitialCatalog = tab === undefined && search.term === "" && products.isPending

  return (
    <Container className={cn("max-w-[1440px] space-y-[26px] pt-6 pb-[26px] min-[1440px]:px-[43px]", loadingInitialCatalog && "min-h-svh")}>
      <section aria-labelledby="shipping-title" className="grid items-center gap-6 rounded-2xl bg-[#F4E8D7] p-6 sm:p-9 lg:min-h-[309px] lg:grid-cols-[minmax(0,650fr)_minmax(0,575fr)] xl:px-[75px]">
        <div className="min-w-0">
          <h1 id="shipping-title" className="text-3xl leading-none font-bold text-brand-burgundy sm:text-4xl">اطلب للشحن الخارجي</h1>
          <p className="mt-5 text-xl leading-tight font-light text-brand-ink">
            منتجات المونة وصناديقنا المختارة مؤهلة للشحن الدولي لكل البلدان المدعومة؛ نرسلها لك بعلب مغلّفة بإحكام لتحفظ جودتها ونكهتها. ومع كل طلب رسالة بصوت الجدة تروي حكاية وصفتها بكل حب.
          </p>
          <ul className="mt-3 flex flex-wrap gap-3">
            {benefits.map(({ label, icon: Icon, className }) => (
              <li key={label} className={cn("flex max-w-full items-center gap-3 rounded-[60px] px-2 py-1 text-start font-sans text-base/none font-normal tracking-normal", className)}>
                <Icon aria-hidden="true" className="size-4 shrink-0" />
                <span className="flex min-h-5 items-center">{label}</span>
              </li>
            ))}
          </ul>
        </div>
        <img src={ASSETS.shippingHero} alt="" width={500} height={234} fetchPriority="high" className="mx-auto h-auto w-full max-w-[450px] object-contain" />
      </section>
      <ShippingDestination />
      <section aria-label="منتجات الشحن الخارجي" className="grid gap-7 lg:ps-0 lg:pe-1.5">
        <div className="flex flex-col items-stretch justify-between gap-4 lg:flex-row">
          <div role="group" aria-label="فئة المنتجات" className="grid w-full max-w-[488px] shrink-0 grid-cols-3 gap-[19px]">
            {catalogTabs.map(({ id, label }) => (
              <Button
                key={id}
                type="button"
                variant="ghost"
                aria-pressed={tab === id}
                onClick={() => {
                  search.submit()
                  setTab(tab === id ? undefined : id)
                }}
                className={cn(
                  "h-[62px] w-full cursor-pointer rounded-lg px-2 text-center font-sans text-base/none font-normal tracking-normal",
                  tab === id
                    ? "bg-brand-burgundy text-[#FAFAFA] hover:bg-brand-burgundy hover:text-[#FAFAFA]"
                    : "bg-brand-sand text-brand-ink hover:bg-brand-sand hover:text-brand-ink",
                )}
              >
                {label}
              </Button>
            ))}
          </div>
          <SearchField value={search.value} onChange={search.setValue} onSearch={search.submit} label="بحث عن منتج أو جدة"
            placeholder={productDiscoveryPlaceholder} className="lg:self-center" />
        </div>
        {search.term === null || result.isPending ? (
          <p role="status" className="py-10 text-center">جاري تحميل المنتجات…</p>
        ) : result.isError ? (
          <div role="alert" className="space-y-3 py-10 text-center">
            <p>صار خطأ أثناء تحميل المنتجات.</p>
            <Button type="button" onClick={() => void (waitingForCategory ? categories.refetch() : products.retry())}>جرّب مرة ثانية</Button>
          </div>
        ) : items.length ? (
          <ul className="grid gap-x-4 gap-y-[30px] sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {items.map((product, index) => <li key={product.id} ref={index === items.length - 1 ? products.pageEnd : undefined}><ProductCard product={product} variant="catalog" channel="shipping" motionSlot={`shipping-${index}`} /></li>)}
          </ul>
        ) : (
          <p role="status" className="py-10 text-center">ما لقينا منتجات شحن مطابقة.</p>
        )}
      </section>
    </Container>
  )
}
