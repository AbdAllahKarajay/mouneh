import { useRef, useState } from "react"
import { Pause } from "lucide-react"
import { isNotFound, useVoiceMessage } from "../api"
import type { GrandmaDetail } from "../data"

type AudioStoryProps = {
  name: string
  audio?: GrandmaDetail["audio"][number]
}

const preview = "٢:٢٠ · «تيتا طبخت... وانت عليك تاكل»"

export function AudioStory({ name, audio }: AudioStoryProps) {
  const ref = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useState(false)
  const [playbackError, setPlaybackError] = useState(false)
  const message = useVoiceMessage(audio?.uuid)
  const src = message.data?.audio_url?.trim()
  const loading = !src && Boolean(audio?.uuid) && (message.isPending || (message.isFetching && message.isError))
  const canRetry = !src && message.isError && !isNotFound(message.error)
  const title = message.data?.title?.trim() || audio?.title.trim() || `اسمع ${name}`
  const details = [audio?.duration, audio?.quote].filter(Boolean).join(" · ")
  const subtitle = details || (src ? "" : preview)
  const status = loading ? "جاري تحميل الرسالة الصوتية…"
    : canRetry ? "تعذّر تحميل الرسالة الصوتية. جرّب مرة ثانية."
    : !src ? "الرسالة الصوتية غير متاحة."
    : playbackError ? "تعذّر تشغيل الرسالة الصوتية. جرّب مرة ثانية."
    : undefined

  function onPlaybackError() {
    setPlaying(false)
    setPlaybackError(true)
  }

  async function toggle() {
    if (canRetry) {
      await message.refetch()
      return
    }
    const element = ref.current
    if (!element) return
    if (!element.paused) {
      element.pause()
      return
    }
    setPlaybackError(false)
    if (element.error) element.load()
    try {
      await element.play()
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) onPlaybackError()
    }
  }

  return (
    <div className="flex min-h-[61px] w-full max-w-[345px] items-center justify-center gap-[25px] rounded-full bg-brand-sand px-3">
      {src && (
        <audio
          ref={ref}
          src={src}
          preload="none"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onEnded={() => setPlaying(false)}
          onEmptied={() => setPlaying(false)}
          onError={onPlaybackError}
        />
      )}

      <button
        type="button"
        onClick={() => void toggle()}
        disabled={loading || (!src && !canRetry)}
        aria-label={playing ? "إيقاف الرسالة الصوتية" : canRetry ? "إعادة تحميل الرسالة الصوتية" : title}
        title={status}
        className="flex size-[30px] shrink-0 items-center justify-center rounded-full bg-brand-burgundy text-brand-cream transition-colors outline-none enabled:cursor-pointer enabled:hover:bg-[#5f1620] focus-visible:ring-2 focus-visible:ring-brand-burgundy/50"
      >
        {playing ? (
          <Pause aria-hidden="true" className="size-3 fill-current" />
        ) : (
          <span aria-hidden="true" className="size-2.5 translate-x-px bg-current [clip-path:polygon(0_0,100%_50%,0_100%)]" />
        )}
      </button>

      <div className="flex w-[216px] min-w-0 flex-col gap-4 py-1 text-start">
        <span className="-my-1 translate-y-px truncate py-1 text-xl leading-none font-light text-brand-ink" title={title}>
          {title}
        </span>
        {subtitle && (
          <span className="-my-1 truncate py-1 text-base leading-none font-light text-[#766357]" title={subtitle}>
            {subtitle}
          </span>
        )}
      </div>
      <span role="status" className="sr-only">{status}</span>
    </div>
  )
}
