/**
 * @component ProductThumb
 * @feature orders
 * @purpose The 64px picture of an order line: a sand block while it loads, the product picture, or the grandma icon
 *          when the product has none (hidden or deleted products too). Nothing swaps from the icon to the picture.
 * @data useProductImages: undefined = loading, "" = no picture
 * @used-by OrderDetailsPage, ReviewDialog
 */
import { ASSETS } from "@/lib/assets"
import { Skeleton } from "@/shared/ui/Skeleton"

const box = "size-16 shrink-0 rounded-[10px]"

export function ProductThumb({ src }: { src: string | undefined }) {
  if (src === undefined) return <Skeleton className={box} />
  return <img src={src || ASSETS.grandmaIcon} alt="" className={`${box} bg-brand-sand object-cover`} />
}
