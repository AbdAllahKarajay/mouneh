import "@fontsource/noto-sans-arabic/arabic-400.css"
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
import {
  AVAILABILITY_OPTIONS,
  CATEGORY_OPTIONS,
  GRANDMA_OPTIONS,
  SEASON_OPTIONS,
} from "../data"
import type { FiltersState, Option, ProductAvailability } from "../types"

const sectionClass = "border-t border-brand-sand pt-4"
const sectionTitleClass = "mb-2 p-0 text-right text-lg/none font-light tracking-normal text-[#2b1a14]"
const optionTextClass = "text-right text-sm/none font-normal tracking-normal text-[#57483d]"
const optionClass = `flex cursor-pointer items-center gap-2 ${optionTextClass}`
const inputClass = "size-4 shrink-0 cursor-pointer accent-brand-burgundy"
const filterButtonClass = "h-[50px] w-full cursor-pointer gap-2.5 rounded-[10px] px-6 py-2.5 text-xl/none font-bold tracking-normal"
const selectItemClass =
  `h-10 rounded-sm px-3.5 py-2.5 ${optionTextClass} data-[state=checked]:bg-brand-olive/25 data-[state=checked]:text-brand-olive focus:bg-brand-olive/25 focus:text-brand-olive! [&>span]:text-inherit! [&>span:first-child]:hidden`

type FilterSelectProps = {
  id: string
  label: string
  allLabel: string
  options: readonly Option[]
  value: string
  onChange: (value: string) => void
}

function FilterSelect({
  id,
  label,
  allLabel,
  options,
  value,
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
      <Select dir="rtl" value={value} onValueChange={onChange}>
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
    </div>
  )
}

type ProductFiltersProps = {
  value: FiltersState
  onChange: (patch: Partial<FiltersState>) => void
  onApply: () => void
  onReset: () => void
}

export function ProductFilters({
  value,
  onChange,
  onApply,
  onReset,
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
            {CATEGORY_OPTIONS.map((option) => (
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
          </div>
        </fieldset>

        <FilterSelect
          id="filter-grandma"
          label="الجدة"
          allLabel="كل الجدّات"
          options={GRANDMA_OPTIONS}
          value={value.grandmaId}
          onChange={(grandmaId) => onChange({ grandmaId })}
        />

        <FilterSelect
          id="filter-season"
          label="الموسم"
          allLabel="كل المواسم"
          options={SEASON_OPTIONS}
          value={value.seasonId}
          onChange={(seasonId) => onChange({ seasonId })}
        />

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
