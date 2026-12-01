import { useRef, useState, type MouseEvent } from "react"
import { Search } from "lucide-react"
import { Container } from "@/components/shared/Container"
import { formatPrice } from "@/components/shared/product-detail/detail"
import { Button } from "@/components/ui/button"
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { ASSETS } from "@/lib/assets"
import { OccasionCard } from "./OccasionCard"
import { OCCASION_TRAY } from "./data"

const benefits = [
  { label: "تجهيز كافة المناسبات", color: "bg-brand-orange" },
  { label: "ضيافة وحلويات أصيلة", color: "bg-brand-olive" },
  { label: "مطبوخة بحب وبركة", color: "bg-brand-burgundy" },
]

const slots = Array.from({ length: 8 }, (_, index) => index)

function normalizeSearch(value: string) {
  return value.trim().replace(/[أإآ]/g, "ا").replace(/[\u064B-\u065F\u0640]/g, "").replace(/\s+/g, " ")
}

export function OccasionsPage() {
  const [query, setQuery] = useState("")
  const [quantity, setQuantity] = useState(0)
  const [cartOpen, setCartOpen] = useState(false)
  const cartTrigger = useRef<HTMLButtonElement>(null)
  const tray = OCCASION_TRAY
  const search = normalizeSearch(query)
  const results = [tray.name, tray.grandma].some((value) => normalizeSearch(value).includes(search)) ? slots : []

  function addTray(event: MouseEvent<HTMLButtonElement>) {
    cartTrigger.current = event.currentTarget
    setQuantity((current) => current + 1)
    setCartOpen(true)
  }

  return (
    <div className="min-h-full bg-[#fffdf8]">
      <Container className="max-w-354.5 pt-6 pb-12.5">
        <section className="grid items-center gap-6 overflow-hidden rounded-[22px] bg-[#f4e8d7] p-5 sm:p-8 lg:grid-cols-[minmax(0,650fr)_minmax(0,500fr)] lg:gap-13.75 xl:mi
        n-h-76.75 xl:px-[5.5%] xl:pt-6.75 xl:pb-11.5">
          <div>
            <h1 className="text-[30px] leading-tight font-bold text-brand-burgundy sm:text-4xl">اطلب للمناسبات</h1>
            <p className="mt-1.25 text-lg leading-[1.4] font-light text-brand-ink sm:text-xl xl:min-h-16.5">
              أطلب الآن أشهى الحلويات والصواني لمناسباتك. حدد عدد الضيوف، واترك علينا الترتيب بقلبٍ دافئ، لتستمتع أنت وضيوفك بأطيب المذاقات وكأنك في بيت العيلة.
            </p>
            <ul className="mt-5 flex flex-wrap gap-2.5 xl:flex-nowrap">
              {benefits.map(({ label, color }) => (
                <li key={label} className={`flex min-h-11 items-center justify-center rounded-2xl px-3 text-center text-base text-brand-cream xl:min-h-11.25 xl:flex-1 xl:px-2 xl:text-xl ${color}`}>
                  {label}
                </li>
              ))}
            </ul>
          </div>
          <img src={ASSETS.occasions} alt="" width={500} height={234} className="mx-auto h-auto w-full max-w-125" />
        </section>

        <form role="search" onSubmit={(event) => event.preventDefault()} className="mt-4 flex min-h-15 w-full max-w-190 items-center gap-2.5 rounded-xl border border-[#d9c9b5] bg-[#fffaf2] px-3 py-1.5 focus-within:ring-2 focus-within:ring-brand-burgundy/30">
          <Input
            type="search"
            aria-label="ابحث عن منتج أو جدة"
            placeholder="دوّر على منتجك أو الجدة المفضلة..."
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="h-10 min-w-0 flex-1 border-0 bg-transparent px-1.75 text-[15px] shadow-none placeholder:text-[#757575] focus-visible:ring-0"
          />
          <Button type="submit" size="icon" aria-label="بحث" className="size-10 shrink-0 rounded-lg">
            <Search className="size-5" />
          </Button>
        </form>

        <p role="status" className={results.length ? "sr-only" : "mt-7.5 text-brand-ink"}>
          {results.length ? `عدد النتائج: ${results.length}` : "ما لقينا منتجات مطابقة لبحثك."}
        </p>
        <div className="mt-7.5 grid gap-x-4 gap-y-7.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 xl:px-1.5">
          {results.map((slot) => <OccasionCard key={slot} onAdd={addTray} />)}
        </div>

        <Dialog open={cartOpen} onOpenChange={setCartOpen}>
          <DialogContent showCloseButton={false} onCloseAutoFocus={(event) => {
            event.preventDefault()
            cartTrigger.current?.focus()
          }}>
            <DialogTitle>سلة المناسبات</DialogTitle>
            <DialogDescription>صينية {tray.name} · الكمية: {quantity}</DialogDescription>
            <p className="text-base text-brand-burgundy">المجموع: {formatPrice(quantity * tray.price)}</p>
            <DialogClose asChild>
              <Button variant="outline" className="justify-self-end">متابعة التصفح</Button>
            </DialogClose>
          </DialogContent>
        </Dialog>
      </Container>
    </div>
  )
}
