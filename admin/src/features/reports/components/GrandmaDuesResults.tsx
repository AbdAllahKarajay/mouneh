import { CirclePercentIcon, CalendarRangeIcon, UsersRoundIcon, WalletIcon } from "lucide-react"
import type { ReactNode } from "react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { duesAmountFields, duesLabels as L } from "@/features/reports/labels"
import type { GrandmaDue, GrandmaDuesReport, ReportRange } from "@/features/reports/types/grandma-dues.types"
import { cn } from "@/lib/utils"
import { DescriptionList } from "@/shared/components/description-list/DescriptionList"
import { formatDate } from "@/shared/lib/format/date"
import { formatAmount } from "@/shared/lib/format/number"

export function DuesAmount({ value, emphasis }: { value: number | null | undefined; emphasis?: boolean }) {
  return (
    <bdi className={cn("tabular-nums", emphasis && "font-semibold", value != null && value < 0 ? "text-destructive" : emphasis && "text-primary")}>
      {formatAmount(value)}
    </bdi>
  )
}

function periodLabel({ date_from, date_to }: ReportRange) {
  return date_from === date_to ? formatDate(date_from) : `${formatDate(date_from)} – ${formatDate(date_to)}`
}

function Metric({ label, value, icon, primary }: { label: string; value: ReactNode; icon?: ReactNode; primary?: boolean }) {
  return (
    <Card className={cn("gap-2 py-4 break-inside-avoid", primary && "border-primary/20 bg-primary/5")}>
      <CardHeader className="px-4">
        <CardTitle className="flex items-center gap-2 text-sm text-muted-foreground">{icon}{label}</CardTitle>
      </CardHeader>
      <CardContent className="px-4 text-lg font-semibold">{value}</CardContent>
    </Card>
  )
}

export function DuesSummary({ report, selected }: { report: GrandmaDuesReport; selected?: GrandmaDue }) {
  const iconClass = "size-4 shrink-0 text-primary"
  return (
    <div className="grid gap-3 sm:grid-cols-3 print:grid-cols-3">
      <Metric label={L.period} value={periodLabel(report)} icon={<CalendarRangeIcon className={iconClass} aria-hidden />} />
      <Metric label={L.grandmaCount} value={<bdi>{formatAmount(report.meta.total)}</bdi>}
        icon={<UsersRoundIcon className={iconClass} aria-hidden />} />
      <Metric label={L.commissionRate} value={<bdi>{formatAmount(report.commission_rate)}٪</bdi>}
        icon={<CirclePercentIcon className={iconClass} aria-hidden />} />
      {selected && (
        <>
          <Metric label={L.total} value={<DuesAmount value={selected.total_value} />} />
          <Metric label={L.platformShare} value={<DuesAmount value={selected.platform_share} />} />
          <Metric label={L.netDue} value={<DuesAmount value={selected.grandma_due} emphasis />}
            icon={<WalletIcon className={iconClass} aria-hidden />} primary />
        </>
      )}
    </div>
  )
}

export function GrandmaDuesBreakdown({ report, due, onClose, onSelect }: {
  report: GrandmaDuesReport
  due: GrandmaDue
  onClose: () => void
  onSelect?: () => void
}) {
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-lg">
        <DialogHeader className="pe-8">
          <DialogTitle>{L.breakdown} — {due.grandma.name}</DialogTitle>
          <DialogDescription>{periodLabel(report)}</DialogDescription>
        </DialogHeader>
        <DescriptionList columns={2} items={[
          ...duesAmountFields.map(({ field, label }) => ({
            label, value: <DuesAmount value={due[field]} emphasis={field === "grandma_due"} />,
          })),
          { label: L.commissionRate, value: <bdi>{formatAmount(report.commission_rate)}٪</bdi> },
        ]} />
        <p className="text-sm text-muted-foreground">{L.calculation}</p>
        {onSelect && (
          <DialogFooter><Button variant="outline" onClick={onSelect}>{L.selectGrandma}</Button></DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  )
}
