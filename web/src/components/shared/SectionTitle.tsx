import * as React from "react"
import { cn } from "@/lib/utils"

export function SectionTitle({
    as: Heading = "h2",
    className,
    ...props
}: React.ComponentProps<"h2"> & { as?: "h2" | "h3" }) {
    return (
        <Heading
        className={cn(
            "text-right font-sans text-[32px] leading-none font-normal tracking-normal text-brand-ink",
            className
        )}
        {...props}
        />
    )
}
