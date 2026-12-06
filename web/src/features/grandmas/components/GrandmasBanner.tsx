import { ASSETS } from "@/lib/assets"

export function GrandmasBanner() {
  return (
    <section
      aria-labelledby="grandmas-title"
      className="relative isolate overflow-hidden rounded-lg bg-[#f2e8d6]"
    >
      <img
        src={ASSETS.mosque}
        srcSet={`${ASSETS.mosque} 435w, ${ASSETS.mosqueLarge} 870w`}
        sizes="209px"
        loading="lazy"
        decoding="async"
        fetchPriority="low"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute -right-10.5 -bottom-25.5 hidden h-79.5 w-52.25 object-cover opacity-30 md:block"
      />

      <div className="grid items-stretch md:min-h-57 md:grid-cols-[minmax(0,1fr)_51.62%]">
        <div className="relative z-10 flex flex-col justify-center gap-[14.9px] p-6 text-right md:py-6 md:ps-[19.63%] md:pe-[5.17%]">
          <h1
            id="grandmas-title"
            className="relative text-[32px] leading-none font-normal text-brand-burgundy"
          >
            جداتنا... أصل الحكاية
          </h1>
          <p className="text-base leading-[normal] font-light text-brand-ink">
            تعرّفوا على الأيادي التي تحفظ نكهة بيوتنا وذكرياتنا، واكتشفوا حكايات
            جداتنا <br className="hidden min-[1391px]:block" />
            ووصفاتهن الأصيلة.
          </p>
        </div>

        <div className="relative order-first h-44 md:order-0 md:h-auto">
          <img
            src={ASSETS.grandmasBanner}
            alt="ثلاث جدّات يبتسمن أمام برطمانات المونة"
            fetchPriority="high"
            className="absolute inset-x-0 top-0 h-full w-full object-cover md:top-[1.74px] md:h-[calc(100%-4px)] xl:object-fill"
          />
        </div>
      </div>
    </section>
  )
}
