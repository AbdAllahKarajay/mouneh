import { useRef, useState } from "react"
import { Pause, Play } from "lucide-react"
import { isNotFound, useVoiceMessage } from "../api"
import type { GrandmaDetail } from "../data"

type AudioStoryProps = {
  audio: GrandmaDetail["audio"][number]
}

export function AudioStory({ audio }: AudioStoryProps) {
  const ref = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useState(false)
  const [playbackError, setPlaybackError] = useState(false)
  const message = useVoiceMessage(audio.uuid)
  const loading = message.isPending || (message.isFetching && message.isError)
  const unavailable = message.isError && isNotFound(message.error)
  const src = message.isSuccess ? message.data.audio_url.trim() : ""
  const canRetry = message.isError && !unavailable
  const title = message.data?.title ?? audio.title
  const status = loading ? "جاري تحميل الرسالة الصوتية…"
    : unavailable || (message.isSuccess && !src) ? "الرسالة الصوتية غير متاحة."
    : canRetry ? "تعذّر تحميل الرسالة الصوتية. جرّب مرة ثانية."
    : playbackError ? "تعذّر تشغيل الرسالة الصوتية. جرّب مرة ثانية."
    : title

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
    <div className="flex items-center gap-3 rounded-lg bg-brand-sand px-4 py-3">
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
        className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-brand-burgundy text-white transition-colors outline-none hover:bg-[#5f1620] focus-visible:ring-2 focus-visible:ring-brand-burgundy/50"
      >
        {playing ? (
          <Pause className="size-4 fill-current" />
        ) : (
          <Play className="size-4 fill-current" />
        )}
      </button>

      <div className="flex min-w-0 flex-col gap-2">
        {/* 20px / 300 / #2B1A14 */}
        <span aria-live="polite" className="text-xl leading-none font-light text-brand-ink">
          {status}
        </span>
        {/* 16px / 300 / #766357 */}
        {(audio.quote || audio.duration) && (
          <span className="text-base leading-none font-light text-[#766357]">
            {[audio.quote, audio.duration].filter(Boolean).join(" · ")}
          </span>
        )}
      </div>
    </div>
  )
}
