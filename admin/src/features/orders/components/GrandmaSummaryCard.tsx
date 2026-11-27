/**
 * @component GrandmaSummaryCard
 * @feature orders
 * @purpose ADM-21: show, copy and print the grandma preparation summary.
 * @props order: OrderDetails from the Backend.
 * @rules Content comes only from buildGrandmaSummary (no customer data, no prices).
 *        Printing prints this card only (`data-print-area` + print CSS in index.css).
 * @uses buildGrandmaSummary, Card, Button
 * @used-by OrderDetailsContent
 */
import { CheckIcon, ClipboardListIcon, CopyIcon, PrinterIcon } from "lucide-react"
import { useMemo, useState } from "react"

import { Button } from "@/components/ui/button"
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ordersLabels } from "@/features/orders/labels"
import { buildGrandmaSummary } from "@/features/orders/lib/grandma-summary"
import type { OrderDetails } from "@/features/orders/types/order.types"

const s = ordersLabels.summary

/** Clipboard API first; falls back to a hidden textarea where the API is unavailable/blocked. */
async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    const area = document.createElement("textarea")
    area.value = text
    area.setAttribute("readonly", "")
    area.style.position = "fixed"
    area.style.opacity = "0"
    document.body.appendChild(area)
    area.select()
    try {
      return document.execCommand("copy")
    } catch {
      return false
    } finally {
      area.remove()
    }
  }
}

export function GrandmaSummaryCard({ order }: { order: OrderDetails }) {
  const summary = useMemo(() => buildGrandmaSummary(order), [order])
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle")

  async function handleCopy() {
    setCopyState((await copyText(summary.text)) ? "copied" : "failed")
    window.setTimeout(() => setCopyState("idle"), 2500)
  }

  return (
    <Card data-print-area className="lg:col-span-2">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <ClipboardListIcon className="size-4 text-primary" aria-hidden="true" />
          {s.title}
        </CardTitle>
        <CardDescription className="print:hidden">{s.description}</CardDescription>
        <CardAction className="flex gap-2 print:hidden">
          <Button variant="outline" size="sm" onClick={handleCopy}>
            {copyState === "copied" ? <CheckIcon /> : <CopyIcon />}
            {copyState === "copied" ? s.copied : s.copy}
          </Button>
          <Button variant="outline" size="sm" onClick={() => window.print()}>
            <PrinterIcon />
            {s.print}
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-3 text-sm">
        <dl className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
          {summary.lines.map((line) => (
            <div key={line.label} className="flex gap-2">
              <dt className="text-muted-foreground">{line.label}:</dt>
              <dd className="font-medium">{line.value}</dd>
            </div>
          ))}
        </dl>
        <div>
          <p className="mb-1 text-muted-foreground">{s.products}:</p>
          <ul className="list-inside space-y-0.5 font-medium">
            {summary.products.map((product) => (
              <li key={product}>{product}</li>
            ))}
          </ul>
        </div>
        {copyState === "failed" && (
          <p role="alert" className="text-sm text-destructive print:hidden">
            {s.copyFailed}
          </p>
        )}
      </CardContent>
    </Card>
  )
}
