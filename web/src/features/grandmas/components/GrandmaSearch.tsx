import { Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

type GrandmaSearchProps = {
  value: string
  onChange: (value: string) => void
}

export function GrandmaSearch({ value, onChange }: GrandmaSearchProps) {
  return (
    <form
      role="search"
      onSubmit={(event) => event.preventDefault()}
      className="flex w-full max-w-md items-center gap-2 rounded-xl border border-brand-sand bg-white p-1 focus-within:ring-2 focus-within:ring-brand-burgundy/30"
    >
      <Input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="ابحث عن جدة بالاسم ..."
        aria-label="بحث عن جدة بالاسم"
        className="h-9 border-0 bg-transparent shadow-none focus-visible:border-transparent focus-visible:ring-0 dark:bg-transparent"
      />
      <Button
        type="submit"
        size="icon"
        aria-label="بحث"
        className="size-9 shrink-0 cursor-pointer rounded-lg"
      >
        <Search className="size-4" />
      </Button>
    </form>
  )
}