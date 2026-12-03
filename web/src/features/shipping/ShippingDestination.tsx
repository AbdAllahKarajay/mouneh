import { Globe2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useCartStore } from "@/shared/cart/cart-store"
import { useFormatPrice } from "@/features/checkout/useFormatPrice"
import { useShippingCountries } from "@/features/checkout/useShippingCountries"

export function ShippingDestination() {
  const countries = useShippingCountries()
  const countryId = useCartStore((state) => state.shippingCountryId)
  const setCountry = useCartStore((state) => state.setShippingCountry)
  const formatPrice = useFormatPrice()
  const country = countries.data?.find(({ id }) => String(id) === countryId)

  return (
    <section aria-labelledby="shipping-country-label" className="mx-auto flex min-h-[87px] max-w-[1020px] flex-wrap items-center justify-center gap-x-8 gap-y-3 rounded-2xl border-2 border-brand-sand px-4 py-4 text-lg sm:gap-x-[54px] sm:px-6">
      <div className="flex flex-wrap items-center justify-center gap-x-7 gap-y-2">
        <label id="shipping-country-label" htmlFor="shipping-country" className="flex items-center gap-2 text-xl">
          <Globe2 aria-hidden="true" className="size-5" /> بلد الوجهة
        </label>
        <Select dir="rtl" value={country ? String(country.id) : ""} onValueChange={setCountry} disabled={!countries.data?.length}>
          <SelectTrigger id="shipping-country" className="min-w-[140px] rounded-2xl border-brand-sand px-2.5 text-base data-[size=default]:h-[43px]">
            <SelectValue placeholder="اختر البلد" />
          </SelectTrigger>
          <SelectContent position="popper">
            {countries.data?.map(({ id, name }) => <SelectItem key={id} value={String(id)}>{name}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      {countries.isPending && <p role="status">جاري تحميل البلدان…</p>}
      {countries.isError && (
        <div role="alert" className="flex flex-wrap items-center gap-2">
          <p>تعذّر تحميل البلدان.</p>
          <Button type="button" variant="outline" onClick={() => void countries.refetch()}>إعادة المحاولة</Button>
        </div>
      )}
      {countries.isSuccess && countries.data.length === 0 && <p role="status">ما في بلدان متاحة للشحن حالياً.</p>}
      {country && (
        <>
          <p role="status" className="rounded-2xl bg-brand-olive px-3 py-1.5 text-brand-cream">
            رسوم الشحن إلى {country.name}: {formatPrice(country.fee)}
          </p>
          <p className="text-right text-xl leading-none font-light text-brand-ink">
            التوصيل خلال <bdi dir="ltr">5 - 7</bdi> أيام
          </p>
        </>
      )}
    </section>
  )
}
