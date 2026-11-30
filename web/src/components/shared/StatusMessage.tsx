import type { ReactNode } from "react"
import { Button } from "@/components/ui/button"

type StatusMessageProps = {
    children: ReactNode
    onRetry?: () => void
}

    export function StatusMessage({ children, onRetry }: StatusMessageProps) {
    return (
        <div
        role={onRetry ? "alert" : "status"}
        className="rounded-2xl border border-brand-sand bg-white/60 p-10 text-center text-brand-ink/70"
        >
        <p>{children}</p>
        {onRetry && (
            <Button type="button" onClick={onRetry} className="mt-4">
            جرّب مرة ثانية
            </Button>
        )}
        </div>
    )
}