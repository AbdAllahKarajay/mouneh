import { ImageIcon } from "lucide-react"
import { useState } from "react"

import { Badge } from "@/components/ui/badge"
import { availabilityLabels, availabilityTones, channelLabels, productChannels, productLabels as L, statusLabels, statusTones } from "@/features/products/labels"
import type { Availability, Channels, ProductStatus } from "@/features/products/types/product.types"
import { cn } from "@/lib/utils"
import { StatusBadge } from "@/shared/components/status-badge/StatusBadge"
import { isHttpUrl } from "@/shared/lib/url/http-url"

export function ProductPhoto({ src, alt, className }: { src?: string; alt: string; className?: string }) {
  const [failedSrc, setFailedSrc] = useState<string>()
  const viewable = src && (src.startsWith("blob:") || isHttpUrl(src)) && src !== failedSrc
  return (
    <div className={cn("flex aspect-square shrink-0 items-center justify-center overflow-hidden rounded-md bg-muted text-muted-foreground", className)}>
      {viewable ? (
        <img src={src} alt={alt} loading="lazy" referrerPolicy="no-referrer" className="size-full object-cover" onError={() => setFailedSrc(src)} />
      ) : (
        <>
          <ImageIcon className="size-5" aria-hidden />
          <span className="sr-only">{L.images.placeholder}</span>
        </>
      )}
    </div>
  )
}

export function ProductStatusBadge({ status }: { status: ProductStatus }) {
  return <StatusBadge label={statusLabels[status]} tone={statusTones[status]} />
}

export function ProductAvailabilityBadge({ availability }: { availability: Availability }) {
  return <StatusBadge label={availabilityLabels[availability]} tone={availabilityTones[availability]} />
}

export function ProductChannelsBadges({ channels }: { channels: Channels }) {
  const enabled = productChannels.filter((channel) => channels[channel])
  if (enabled.length === 0) return <span className="text-muted-foreground">—</span>
  return (
    <div className="flex flex-wrap gap-1">
      {enabled.map((channel) => <Badge key={channel} variant="secondary">{channelLabels[channel]}</Badge>)}
    </div>
  )
}
