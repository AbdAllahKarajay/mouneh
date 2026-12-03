import { StarIcon, UserRoundIcon } from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { grandmasLabels, grandmaStatuses } from "@/features/grandmas/labels"
import type { GrandmaStatus } from "@/features/grandmas/types/grandma.types"
import { StatusBadge } from "@/shared/components/status-badge/StatusBadge"
import { isHttpUrl } from "@/shared/lib/url/http-url"

export function GrandmaPhoto({ url, large = false }: { url?: string | null; large?: boolean }) {
  return (
    <Avatar size="lg" className={large ? "size-16" : undefined}>
      {url && isHttpUrl(url) && <AvatarImage src={url} alt={grandmasLabels.preview} referrerPolicy="no-referrer" />}
      <AvatarFallback>
        <UserRoundIcon className={large ? "size-6" : "size-4"} aria-hidden />
        <span className="sr-only">{grandmasLabels.noImage}</span>
      </AvatarFallback>
    </Avatar>
  )
}

export function GrandmaStatusBadge({ status }: { status: GrandmaStatus }) {
  const { label, tone } = grandmaStatuses[status]
  return <StatusBadge label={label} tone={tone} />
}

export function GrandmaOfMonthBadge() {
  return (
    <Badge variant="outline" className="border-primary/20 bg-primary/10 text-primary">
      <StarIcon aria-hidden />
      {grandmasLabels.ofMonth}
    </Badge>
  )
}
