/**
 * @page OccasionsPage
 * @feature occasions
 * @purpose Displays the occasions hero, searchable product catalog and tray confirmation.
 * @data Uses the event product feed and shared cart.
 * @uses SearchField, OccasionCard
 * @spec Figma occasions hero benefit text and pill layout
 */
import { useRef, useState, type MouseEvent } from "react"
import { Link } from "react-router-dom"
import { apiErrorMessage, type Schemas } from "@/api/contract"
import { Container } from "@/components/shared/Container"
import { SearchField } from "@/components/shared/SearchField"
import { useFormatPrice } from "@/features/checkout/useFormatPrice"
import { Button } from "@/components/ui/button"
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { ASSETS } from "@/lib/assets"
import { cn } from "@/lib/utils"
import { useDebouncedSearch } from "@/shared/lib/useDebouncedSearch"
import { useProductFeed } from "@/features/products/api"
import { useAddToCart, useCart } from "@/shared/cart"
import { OccasionCard } from "./OccasionCard"

const benefits = [
  { label: "تجهيز كافة المناسبات", className: "w-[145px] bg-brand-orange/15 text-brand-orange" },
  { label: "ضيافة وحلويات أصيلة", className: "w-[143px] bg-brand-olive/15 text-brand-olive" },
  { label: "مطبوخة بحب وبركة", className: "w-[137px] bg-brand-burgundy/15 text-brand-burgundy" },
]

const selectOccasionProducts = (products: Schemas["Product"][]) => products

export function OccasionsPage() {
  const formatPrice = useFormatPrice()
  const search = useDebouncedSearch()
  const [selected, setSelected] = useState<Schemas["Product"]>()
  const [cartOpen, setCartOpen] = useState(false)
  const cartTrigger = useRef<HTMLButtonElement>(null)
  const { add } = useAddToCart()
  const { items, orderType } = useCart()
  const products = useProductFeed({ channel: "event", q: search.term || undefined }, { enabled: search.term !== null, select: selectOccasionProducts })
  const results = products.data ?? []
  const quantity = orderType === "event" ? items.find(({ productId }) => productId === String(selected?.id))?.quantity ?? 0 : 0

  async function addTray(event: MouseEvent<HTMLButtonElement>, product: Schemas["Product"]) {
    cartTrigger.current = event.currentTarget
    const result = await add(String(product.id), { orderType: "event", feedbackOnSuccess: false })
    if (result?.status !== "added") return
    setSelected(product)
    setCartOpen(true)
  }

  return (
    <div className="min-h-full bg-brand-paper">
      <Container className={cn("max-w-354.5 pt-6 pb-12.5", products.isPending && search.term === "" && "min-h-svh")}>
        <section className="grid items-center gap-6 overflow-hidden rounded-lg bg-[#f4e8d7] p-5 sm:p-8 lg:grid-cols-[minmax(0,650fr)_minmax(0,500fr)] lg:gap-13.75 xl:mi
        n-h-76.75 xl:px-[5.5%] xl:pt-6.75 xl:pb-11.5">
          <div>
            <h1 className="text-[30px] leading-tight font-bold text-brand-burgundy sm:text-4xl">اطلب للمناسبات</h1>
            <p className="mt-1.25 text-lg leading-[1.4] font-light text-brand-ink sm:text-xl xl:min-h-16.5">
              أطلب الآن أشهى الحلويات والصواني لمناسباتك. حدد عدد الضيوف، واترك علينا الترتيب بقلبٍ دافئ، لتستمتع أنت وضيوفك بأطيب المذاقات وكأنك في بيت العيلة.
            </p>
            <ul className="mt-5 flex flex-wrap gap-3">
              {benefits.map(({ label, className }) => (
                <li key={label} className={cn("flex min-h-7 max-w-full items-center rounded-[60px] px-2 py-1 text-start font-sans text-base/none font-normal tracking-normal", className)}>
                  {label}
                </li>
              ))}
            </ul>
          </div>
          <img src={ASSETS.occasions} alt="" width={500} height={234} className="mx-auto h-auto w-full max-w-125" />
        </section>

        <SearchField value={search.value} onChange={search.setValue} onSearch={search.submit} label="ابحث عن منتج أو جدة"
          placeholder="دوّر على منتجك أو الجدة المفضلة..." className="mt-4" />

        <p role="status" className={results.length ? "sr-only" : "mt-7.5 text-brand-ink"}>
          {products.isPending ? "جاري تحميل منتجات المناسبات…" : products.isError ? apiErrorMessage(products.error) : results.length ? `عدد النتائج: ${products.total}` : "ما لقينا منتجات مطابقة لبحثك."}
        </p>
        <div className="mt-7.5 grid gap-x-4 gap-y-7.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 xl:px-1.5">
          {results.map((product, index) => <OccasionCard key={product.id} endRef={index === results.length - 1 ? products.pageEnd : undefined} product={product} motionSlot={`occasions-${index}`} onAdd={(event) => void addTray(event, product)} />)}
        </div>

        <Dialog open={cartOpen} onOpenChange={setCartOpen}>
          <DialogContent showCloseButton={false} onCloseAutoFocus={(event) => {
            event.preventDefault()
            cartTrigger.current?.focus()
          }}>
            <DialogTitle>سلة المناسبات</DialogTitle>
            <DialogDescription>{selected?.name} · الكمية: {quantity}</DialogDescription>
            {selected && <p className="text-base text-brand-burgundy">المجموع: {formatPrice(quantity * selected.price)}</p>}
            <Button asChild><Link to="/cart">عرض السلة</Link></Button>
            <DialogClose asChild>
              <Button variant="outline" className="justify-self-end">متابعة التصفح</Button>
            </DialogClose>
          </DialogContent>
        </Dialog>
      </Container>
    </div>
  )
}
