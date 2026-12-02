import { useState } from "react"
import { CalendarDays, CircleCheckBig, Info, Package } from "lucide-react"
import { Container } from "@/components/shared/Container"
import { Breadcrumb } from "@/components/shared/product-detail/Breadcrumb"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { BoxContents } from "@/features/box-detail/components/BoxContents"
import { BOX_DETAILS } from "@/features/box-detail/data"
import { WEEKLY_SHAM_PLAN } from "./data"

const box = BOX_DETAILS["mouneh-shami-box"]
const cover = { src: "/images/weekly-sham-box.png", alt: box.name }
const gallery = [cover, box.images[2], box.images[1], box.images[3]]
const benefits = [
  "مونة بيتية محضّرة بأيدي جداتنا",
  "تشكيلة متنوعة من المونة",
  "توصيل منتظم إلى باب بيتك",
  "طعم شامي أصيل",
]
const facts = [
  { icon: CalendarDays, label: "مدة الاشتراك", value: "4 أسابيع" },
  { icon: Package, label: "عدد التسليمات", value: "4 تسليمات (مرة أسبوعياً)" },
]

export function WeeklySubscriptionPage() {
  const [images, setImages] = useState(gallery)
  const [mainImage, ...thumbnails] = images

  function selectImage(index: number) {
    setImages((current) => {
      const next = [...current]
      ;[next[0], next[index]] = [next[index], next[0]]
      return next
    })
  }

  return (
    <div dir="rtl" className="min-h-full bg-brand-paper font-sans text-brand-ink">
      <Container className="max-w-[1388px] py-5 sm:pb-8">
        <Breadcrumb items={[
          { label: "الرئيسية", to: "/" },
          { label: "الاشتراكات", to: "/subscriptions" },
          { label: WEEKLY_SHAM_PLAN.name },
        ]} />

        <div className="mt-7 grid items-start gap-8 lg:grid-cols-[620.5fr_651.5fr] lg:gap-12">
          <section aria-labelledby="weekly-plan-title" className="grid justify-items-start gap-4">
            <p className="flex h-[30px] w-[122px] items-center rounded-[8px] bg-brand-sand px-[14px] py-[5px] text-[16px] leading-none font-light whitespace-nowrap text-brand-burgundy">
              اشتراك أسبوعي
            </p>
            <h1 id="weekly-plan-title" className="mt-2 text-[36px] leading-none font-bold text-[#39271e]">
              {WEEKLY_SHAM_PLAN.name}
            </h1>
            <div className="mt-2 flex items-center gap-3 text-2xl leading-none font-bold text-[#5c473e]">
              <img src="/images/weekly-sham-grandma.png" alt="" className="size-[58px] rounded-full border border-[#dfceb2] object-cover" />
              <p>من مطبخ تيتة أم أحمد</p>
            </div>
            <p className="mt-1 text-[32px] leading-none font-bold text-brand-burgundy">{WEEKLY_SHAM_PLAN.price}</p>
            <p className="mt-1 text-base leading-none font-light text-[#5c473e]">
              تشكيلة من أطيب أصناف المونة الشامية البيتية، بتوصلك كل أسبوع من مطبخ جداتنا.
            </p>
            <dl className="grid w-full grid-cols-2 gap-2">
              {facts.map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex min-h-[82px] flex-col items-center justify-center gap-1 rounded-[10px] border border-[#dfceb2] bg-brand-cream p-2 text-center leading-none">
                  <Icon aria-hidden="true" className="size-6 text-brand-olive" />
                  <dt className="font-bold text-brand-olive">{label}</dt>
                  <dd className="font-light">{value}</dd>
                </div>
              ))}
            </dl>
            <p className="flex min-h-[54px] w-full items-center gap-2 rounded-[10px] bg-brand-sand px-4 py-3 text-lg leading-none font-light text-[#5c473e]">
              <Info aria-hidden="true" className="size-[18px] shrink-0 text-brand-ink" />
              <span><span className="me-2 text-brand-ink">ملاحظة:</span> الأسعار لا تشمل رسوم التوصيل.</span>
            </p>
            <Dialog>
              <DialogTrigger asChild>
                <Button className="h-[50px] w-full cursor-pointer rounded-[10px] bg-brand-burgundy px-6 text-xl leading-none font-bold text-[#fbfbfb] hover:bg-brand-burgundy/90">
                  اشترك الآن
                </Button>
              </DialogTrigger>
              <DialogContent dir="rtl">
                <DialogHeader className="sm:text-start">
                  <DialogTitle>الاشتراك في {WEEKLY_SHAM_PLAN.name}</DialogTitle>
                  <DialogDescription>إتمام الاشتراك عبر الموقع غير متاح حالياً.</DialogDescription>
                </DialogHeader>
              </DialogContent>
            </Dialog>
          </section>

          <div className="grid gap-4">
            <img src={mainImage.src} alt={mainImage.alt} fetchPriority="high" className="aspect-4/3 w-full rounded-xl object-cover" />
            <ul className="grid grid-cols-3 gap-3.5">
              {thumbnails.map((image, index) => (
                <li key={index}>
                  <button
                    type="button"
                    aria-label={`عرض صورة ${image.alt}`}
                    onClick={() => selectImage(index + 1)}
                    className="block aspect-[7/5] w-full cursor-pointer overflow-hidden rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-burgundy"
                  >
                    <img src={image.src} alt="" className="size-full object-cover" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-8 grid gap-5 lg:mt-11 lg:grid-cols-[minmax(0,1fr)_284px]">
          <BoxContents items={box.contents} layout="subscription" />
          <aside aria-labelledby="weekly-benefits-title" className="relative isolate min-h-[350px] overflow-hidden rounded-[18px] border border-[#dfceb2] bg-brand-cream px-7 pt-[17px] pb-[126px]">
            <h2 id="weekly-benefits-title" className="text-2xl leading-none font-bold text-brand-burgundy">مزايا الاشتراك</h2>
            <ul className="mt-5 grid gap-5 text-lg leading-tight font-light text-[#5c473e]">
              {benefits.map((benefit) => (
                <li key={benefit} className="flex items-center gap-2">
                  <CircleCheckBig aria-hidden="true" className="size-5 shrink-0 text-brand-olive" />
                  {benefit}
                </li>
              ))}
            </ul>
            <img src="/images/سله.png" alt="" width={228} height={152} className="pointer-events-none absolute bottom-2.5 left-2 -z-10 opacity-75" />
          </aside>
        </div>
      </Container>
    </div>
  )
}
