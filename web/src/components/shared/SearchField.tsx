import { Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

export const productDiscoveryPlaceholder = "دوّر على منتجك يلي بتحبّو أو الجدة المفضلة..."

type SearchFieldProps = {
    value: string
    onChange: (value: string) => void
    onSearch: () => void
    placeholder: string
    label: string
    placeholderColor?: "brown" | "gray"
    className?: string
}

export function SearchField({ value, onChange, onSearch, placeholder, label, placeholderColor = "brown", className }: SearchFieldProps) {
    return (
        <form
        role="search"
        onSubmit={(event) => {
            event.preventDefault()
            onSearch()
        }}
        className={cn("flex h-[54px] w-full max-w-[760px] items-center gap-2.5 rounded-lg border border-[#D9C9B5] bg-[#FFFAF2] px-3 py-1.5 transition-colors focus-within:border-brand-burgundy focus-within:ring-2 focus-within:ring-brand-burgundy/30", className)}
        >
        <Input
            type="search"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            placeholder={placeholder}
            aria-label={label}
            className={cn(
                "h-full flex-1 border-0 bg-transparent px-2 text-right font-sans text-base/none font-light text-brand-ink shadow-none focus-visible:ring-0 md:text-base/none dark:bg-transparent",
                placeholderColor === "gray" ? "placeholder:text-[#757575]" : "placeholder:text-[#766357]",
            )}
        />
        <Button
            type="submit"
            size="icon"
            aria-label="بحث"
            className="size-10 shrink-0 cursor-pointer rounded-[8px] bg-brand-burgundy text-[#FAFAFA]"
        >
            <Search aria-hidden="true" className="size-4" />
        </Button>
        </form>
    )
}
