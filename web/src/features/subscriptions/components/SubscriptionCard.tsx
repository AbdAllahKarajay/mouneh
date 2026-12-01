import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { ASSETS } from "@/lib/assets"

type SubscriptionCardProps = {
  name: string
  deliveries: readonly string[]
  price: string
  detailsPath?: string
}

const grandma = "من تيتة أم أحمد"
const detailsButtonClass = "h-[45px] w-full rounded-[10px] text-xl font-bold text-[#fbfbfb]"

export function SubscriptionCard({ name, deliveries, price, detailsPath }: SubscriptionCardProps) {
  return (
    <article className="overflow-hidden rounded-2xl border border-[#dfceb2] bg-brand-cream text-center text-brand-ink">
      <img
        src={ASSETS.subscriptionBox}
        alt=""
        width={323}
        height={139}
        loading="lazy"
        className="aspect-[399.33/172.03] w-full object-cover"
      />
      <div className="flex flex-col gap-2 px-4 pt-3.5 pb-4">
        <h3 className="pb-px text-lg leading-[23px] font-bold">{name}</h3>
        <p className="pb-[11px] leading-5 text-[#801e2c]">{grandma}</p>
        <div className="rounded-xl bg-brand-sand px-2 py-3 leading-[21px] text-[#5c473e]">
          {deliveries.map((line) => <p key={line}>{line}</p>)}
        </div>
        <p className="rounded-[7px] bg-brand-sand px-3 pt-3.5 pb-[13px] leading-5 text-brand-burgundy">
          السعر: {price}
        </p>
        {detailsPath ? (
          <Button asChild className={detailsButtonClass}>
            <Link to={detailsPath}>
              عرض التفاصيل
              <span className="sr-only"> — {name}</span>
            </Link>
          </Button>
        ) : <Dialog>
          <DialogTrigger asChild>
            <Button className={detailsButtonClass}>
              عرض التفاصيل
              <span className="sr-only"> — {name}</span>
            </Button>
          </DialogTrigger>
          <DialogContent showCloseButton={false} className="p-6">
            <DialogHeader>
              <DialogTitle className="text-xl font-bold text-brand-burgundy">{name}</DialogTitle>
              <DialogDescription className="text-base">{grandma}</DialogDescription>
            </DialogHeader>
            <div className="space-y-2 text-base">
              {deliveries.map((line) => <p key={line}>{line}</p>)}
              <p className="text-brand-burgundy">السعر: {price}</p>
              <p className="text-muted-foreground">الأسعار لا تشمل رسوم التوصيل.</p>
            </div>
            <DialogClose asChild>
              <Button variant="outline" className="justify-self-end">إغلاق</Button>
            </DialogClose>
          </DialogContent>
        </Dialog>}
      </div>
    </article>
  )
}
