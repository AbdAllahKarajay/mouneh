import "@fontsource/noto-sans-arabic/arabic-400.css"
import type { ReactNode } from "react"
import { Funnel } from "lucide-react"
import { Button } from "@/components/ui/button"
import { PRIMARY_BUTTON_HOVER } from "@/lib/button-styles"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { AVAILABILITY_OPTIONS } from "../data"
import type { FiltersState, Option, ProductAvailability, ProductSort } from "../types"

const sectionClass = "border-t border-brand-sand pt-4"
const sectionTitleClass = "mb-2 p-0 text-right text-lg/none font-light tracking-normal text-[#2b1a14]"
const optionTextClass = "text-right text-sm/none font-normal tracking-normal text-[#57483d]"
const optionClass = `flex cursor-pointer items-center gap-2 ${optionTextClass}`
const inputClass = "size-4 shrink-0 cursor-pointer accent-brand-burgundy"
const filterButtonClass = "h-[50px] w-full cursor-pointer gap-2.5 rounded-lg px-6 py-2.5 text-xl/none font-bold tracking-normal"
const selectItemClass =
  `h-10 rounded-sm px-3.5 py-2.5 ${optionTextClass} data-[state=checked]:bg-brand-olive/25 data-[state=checked]:text-brand-olive focus:bg-brand-olive/25 focus:text-brand-olive! [&>span]:text-inherit! [&>span:first-child]:hidden`
const sortOptions: Option<ProductSort>[] = [
  { id: "most_ordered", label: "الأكثر طلباً" }, { id: "price_asc", label: "السعر من الأقل" },
  { id: "price_desc", label: "السعر من الأعلى" }, { id: "rating", label: "الأعلى تقييماً" },
]

type FilterSelectProps = {
  id: string
  label: string
  allLabel: string
  options: readonly Option[]
  value: string
  disabled?: boolean
  children?: ReactNode
  onChange: (value: string) => void
}

function FilterSelect({
  id,
  label,
  allLabel,
  options,
  value,
  disabled,
  children,
  onChange,
}: FilterSelectProps) {
  return (
    <div className={sectionClass}>
      <label
        htmlFor={id}
        className={`block ${sectionTitleClass}`}
      >
        {label}
      </label>
      <Select dir="rtl" value={value} onValueChange={onChange} disabled={disabled}>
        <SelectTrigger
          id={id}
          className="w-full rounded-lg border-brand-sand bg-brand-cream px-3.5 py-2.5 data-[size=default]:h-10 [&_svg]:text-[#766357] data-[state=open]:[&_svg]:rotate-180"
        >
          <SelectValue className="text-right font-['Noto_Sans_Arabic',var(--font-sans)] text-[15px]/[17px] font-normal tracking-normal text-[#5c473e]" />
        </SelectTrigger>
        <SelectContent
          dir="rtl"
          position="popper"
          className="w-(--radix-select-trigger-width) rounded-sm bg-brand-cream font-sans tracking-normal text-[#766357] shadow-sm ring-brand-sand data-[side=bottom]:translate-y-0 data-[side=top]:translate-y-0 **:data-[slot^=select-scroll]:bg-brand-cream"
        >
          <SelectItem value="all" className={selectItemClass}>{allLabel}</SelectItem>
          {options.map((option) => (
            <SelectItem key={option.id} value={option.id} className={selectItemClass}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {children}
    </div>
  )
}

type ProductFiltersProps = {
  value: FiltersState
  onChange: (patch: Partial<FiltersState>) => void
  onApply: () => void
  onReset: () => void
  categoryOptions: readonly Option[]
  seasonOptions: readonly Option[]
  grandmaOptions: readonly Option[]
  categoryStatus: "pending" | "error" | "success"
  seasonStatus: "pending" | "error" | "success"
  grandmaStatus: "pending" | "error" | "success"
  onRetryCategories: () => void
  onRetrySeasons: () => void
  onRetryGrandmas: () => void
}

function FilterOptionsStatus({ status, empty, label, emptyMessage, onRetry }: {
  status: ProductFiltersProps["categoryStatus"]
  empty: boolean
  label: string
  emptyMessage: string
  onRetry: () => void
}) {
  if (status === "pending") return <p role="status" className={optionTextClass}>جاري تحميل {label}…</p>
  if (status === "error") return (
    <p role="alert" className={optionTextClass}>
      تعذّر تحميل {label}. <button type="button" className="cursor-pointer underline" onClick={onRetry}>جرّب مرة ثانية</button>
    </p>
  )
  return empty ? <p role="status" className={optionTextClass}>{emptyMessage}</p> : null
}

export function ProductFilters({
  value,
  onChange,
  onApply,
  onReset,
  categoryOptions,
  seasonOptions,
  grandmaOptions,
  categoryStatus,
  seasonStatus,
  grandmaStatus,
  onRetryCategories,
  onRetrySeasons,
  onRetryGrandmas,
}: ProductFiltersProps) {
  function toggleAvailability(id: ProductAvailability) {
    const next = value.availability.includes(id)
      ? value.availability.filter((item) => item !== id)
      : [...value.availability, id]
    onChange({ availability: next })
  }

  return (
    <aside
      aria-labelledby="filters-title"
      className="rounded-2xl border border-brand-sand bg-brand-cream p-4 font-sans"
    >
      <div className="flex items-center justify-between">
        <h2
          id="filters-title"
          className="text-right text-2xl/none font-bold tracking-normal text-brand-burgundy"
        >
          تصفية المنتجات
        </h2>
        <Funnel aria-hidden="true" className="size-4 text-brand-burgundy" />
      </div>

      <form
        onSubmit={(event) => {
          event.preventDefault()
          onApply()
        }}
        className="mt-4 flex flex-col gap-4"
      >
        <fieldset>
          <legend className={sectionTitleClass}>التصنيف</legend>
          <div className="flex flex-col gap-2">
            {[{ id: "all", label: "الكل" }, ...categoryOptions].map((option) => (
              <label key={option.id} className={optionClass}>
                <input
                  type="radio"
                  name="category"
                  checked={value.category === option.id}
                  onChange={() => onChange({ category: option.id })}
                  className={inputClass}
                />
                {option.label}
              </label>
            ))}
            <FilterOptionsStatus status={categoryStatus} empty={categoryOptions.length === 0} label="التصنيفات" emptyMessage="لا توجد تصنيفات متاحة." onRetry={onRetryCategories} />
          </div>
        </fieldset>

        <FilterSelect
          id="filter-grandma"
          label="الجدة"
          allLabel="كل الجدّات"
          options={grandmaOptions}
          value={value.grandmaId}
          disabled={grandmaOptions.length === 0}
          onChange={(grandmaId) => onChange({ grandmaId })}
        >
          <FilterOptionsStatus status={grandmaStatus} empty={grandmaOptions.length === 0} label="الجدّات" emptyMessage="لا توجد جدّات." onRetry={onRetryGrandmas} />
        </FilterSelect>

        <FilterSelect
          id="filter-season"
          label="الموسم"
          allLabel="كل المواسم"
          options={seasonOptions}
          value={value.seasonId}
          disabled={seasonOptions.length === 0}
          onChange={(seasonId) => onChange({ seasonId })}
        >
          <FilterOptionsStatus status={seasonStatus} empty={seasonOptions.length === 0} label="المواسم" emptyMessage="لا توجد مواسم متاحة." onRetry={onRetrySeasons} />
        </FilterSelect>

        <FilterSelect id="filter-sort" label="الفرز" allLabel="الأحدث" options={sortOptions} value={value.sort && value.sort !== "newest" ? value.sort : "all"}
          onChange={(id) => onChange({ sort: sortOptions.find((option) => option.id === id)?.id })} />

        <div className={sectionClass}>
          <fieldset>
            <legend className={sectionTitleClass}>حالة التوفر</legend>
            <div className="flex flex-col gap-2">
              {AVAILABILITY_OPTIONS.map((option) => (
                <label key={option.id} className={optionClass}>
                  <input
                    type="checkbox"
                    checked={value.availability.includes(option.id)}
                    onChange={() => toggleAvailability(option.id)}
                    className={inputClass}
                  />
                  {option.label}
                </label>
              ))}
            </div>
          </fieldset>
        </div>

        <div className={`${sectionClass} flex flex-col gap-2.5`}>
          <Button type="submit" className={`${filterButtonClass} bg-brand-burgundy text-[#fbfbfb] ${PRIMARY_BUTTON_HOVER}`}>
            تطبيق الفلاتر
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={onReset}
            className={`${filterButtonClass} border-[#d9c9b5] bg-brand-cream text-brand-burgundy hover:bg-[#efe3cf] hover:text-brand-burgundy`}
          >
            إعادة التعيين
          </Button>
        </div>
      </form>
    </aside>
  )
}
