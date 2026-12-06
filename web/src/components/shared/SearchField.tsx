/**
 * @component SearchField
 * @feature shared
 * @purpose Renders the catalog search input, submit button and RTL clear button.
 * @data Receives the current query and callbacks from the page.
 * @rules Clearing changes only the query and returns focus to the input.
 * @uses Input, Button, lucide-react
 * @used-by ProductsPage, GrandmasPage, GrandmaProducts, ShippingPage, OccasionsPage
 */
import { useRef } from "react"
import { Search, X } from "lucide-react"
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
    const inputRef = useRef<HTMLInputElement>(null)

    return (
        <form
        role="search"
        onSubmit={(event) => {
            event.preventDefault()
            onSearch()
        }}
        className={cn("flex h-[54px] w-full max-w-[760px] items-center gap-2.5 rounded-lg border border-[#D9C9B5] bg-[#FFFAF2] px-3 py-1.5 transition-colors focus-within:border-brand-burgundy focus-within:ring-2 focus-within:ring-brand-burgundy/30", className)}
        >
        <div className="relative h-full min-w-0 flex-1">
            <Input
                ref={inputRef}
                type="search"
                value={value}
                onChange={(event) => onChange(event.target.value)}
                placeholder={placeholder}
                aria-label={label}
                className={cn(
                    "h-full border-0 bg-transparent px-2 text-start font-sans text-base/none font-light text-brand-ink shadow-none focus-visible:ring-0 md:text-base/none dark:bg-transparent [&::-webkit-search-cancel-button]:hidden",
                    placeholderColor === "gray" ? "placeholder:text-[#757575]" : "placeholder:text-[#766357]",
                    value && "ps-10",
                )}
            />
            {value && (
                <button
                    type="button"
                    aria-label="مسح البحث"
                    onClick={() => {
                        onChange("")
                        inputRef.current?.focus()
                    }}
                    className="absolute inset-y-0 start-0 grid w-9 cursor-pointer place-items-center rounded-md text-brand-burgundy focus-visible:outline-2 focus-visible:outline-brand-burgundy"
                >
                    <X aria-hidden="true" className="size-4" />
                </button>
            )}
        </div>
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
