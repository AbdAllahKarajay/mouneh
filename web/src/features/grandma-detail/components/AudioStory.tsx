import { useRef, useState } from "react"
import { Pause, Play } from "lucide-react"
import type { GrandmaDetail } from "../data"

type AudioStoryProps = {
  audio: NonNullable<GrandmaDetail["audio"]>
}

export function AudioStory({ audio }: AudioStoryProps) {
  const ref = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useState(false)

  function toggle() {
    const element = ref.current
    if (!element) return // لا يوجد ملف صوت بعد
    if (element.paused) void element.play()
    else element.pause()
  }

  return (
    <div className="flex items-center gap-3 rounded-full bg-brand-sand px-4 py-3">
      {audio.src && (
        <audio
          ref={ref}
          src={audio.src}
          preload="none"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onEnded={() => setPlaying(false)}
        />
      )}

      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? "إيقاف الرسالة الصوتية" : audio.title}
        className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-brand-burgundy text-white transition-colors outline-none hover:bg-[#5f1620] focus-visible:ring-2 focus-visible:ring-brand-burgundy/50"
      >
        {playing ? (
          <Pause className="size-4 fill-current" />
        ) : (
          <Play className="size-4 fill-current" />
        )}
      </button>

      <div className="flex min-w-0 flex-col gap-2">
        {/* 20px / 300 / #2B1A14 */}
        <span className="text-xl leading-none font-light text-brand-ink">
          {audio.title}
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