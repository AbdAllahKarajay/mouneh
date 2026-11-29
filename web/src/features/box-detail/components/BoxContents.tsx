import type { BoxItem } from "../data"

type BoxContentsProps = {
  items: readonly BoxItem[]
}

export function BoxContents({ items }: BoxContentsProps) {
  return (
    <section
      aria-labelledby="box-contents-title"
      className="rounded-xl border border-brand-sand bg-brand-sand/30 p-4"
    >
      <h2
        id="box-contents-title"
        className="text-base font-bold text-brand-burgundy"
      >
        محتويات الصندوق
      </h2>

      <ul className="mt-3">
        {items.map((item) => (
          <li
            key={item.id}
            className="flex items-center gap-3 border-b border-brand-sand py-2 last:border-b-0 last:pb-0"
          >
            <img
              src={item.image}
              alt=""
              loading="lazy"
              className="h-8 w-11 shrink-0 rounded-md object-cover"
            />
            <span className="flex-1 font-cocon text-[11.8px] leading-[27.2px] font-bold text-[#382B24]">
              {item.name}
            </span>
            <span className="font-cocon text-[13.3px] leading-[23.8px] font-normal text-[#67594D]">
              {item.quantity}
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}