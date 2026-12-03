import { ImageIcon } from "lucide-react"
import { useState } from "react"

import { subscriptionLabels as L } from "@/features/subscriptions/labels"
import { cn } from "@/lib/utils"
import { isHttpUrl } from "@/shared/lib/url/http-url"

export function PlanPhoto({ url, alt = L.plan.image, className }: { url?: string | null; alt?: string; className?: string }) {
  const [failed, setFailed] = useState<string>()
  const showImage = url && url !== failed && (isHttpUrl(url) || url.startsWith("blob:"))
  return (
    <div className={cn("flex aspect-square shrink-0 items-center justify-center overflow-hidden rounded-md bg-muted text-muted-foreground", className)}>
      {showImage ? (
        <img src={url} alt={alt} loading="lazy" referrerPolicy="no-referrer" className="size-full object-cover" onError={() => setFailed(url)} />
      ) : <ImageIcon className="size-5" aria-hidden />}
    </div>
  )
}
