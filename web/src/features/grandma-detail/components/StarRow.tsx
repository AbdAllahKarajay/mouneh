import { Star } from "lucide-react"
import { cn } from "@/lib/utils"

type StarRowProps = {
  className?: string
}

export function StarRow({ className }: StarRowProps) {
  return (
    <span aria-hidden="true" className="flex gap-0.5">
      {Array.from({ length: 5 }, (_, i) => (
        <Star
          key={i}
          className={cn("size-4 fill-brand-orange text-brand-orange", className)}
        />
      ))}
    </span>
  )
}