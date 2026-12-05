/**
 * @component FileUploadButton
 * @feature shared
 * @purpose Pick one file, check its type and size against the Swagger upload limits, upload it
 *          and hand back the stable URL the Backend returns.
 * @props kind ("image" | "audio"), upload(file) → url, onUploaded(url), disabled.
 * @rules - Client checks are a convenience; the Backend re-checks the real content (413 / 415 / 422).
 *        - Errors (ApiError message or a local check) are shown under the button.
 * @uses Button, Spinner, UPLOAD_LIMITS
 * @used-by BoxImagesDialog (boxes), VoiceMessageFormDialog (shared/voice-messages)
 */
import { UploadIcon } from "lucide-react"
import { useRef, useState } from "react"

import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { toApiError } from "@/shared/lib/api/api-error"

/** Swagger upload limits (ADR-026). The Backend re-checks the real content. */
const UPLOAD_LIMITS = {
  image: { types: ["image/jpeg", "image/png", "image/webp"], maxBytes: 5 * 1024 * 1024, accept: ".jpg,.jpeg,.png,.webp" },
  audio: { types: ["audio/mpeg", "audio/mp4", "audio/x-m4a", "audio/m4a"], maxBytes: 20 * 1024 * 1024, accept: ".mp3,.m4a" },
} as const

const L = {
  choose: "رفع ملف",
  uploading: "جارٍ الرفع…",
  imageHint: "JPEG أو PNG أو WebP حتى 5 ميغابايت.",
  audioHint: "MP3 أو M4A حتى 20 ميغابايت.",
  wrongType: "نوع الملف غير مدعوم.",
  tooLarge: (mb: number) => `حجم الملف أكبر من ${mb} ميغابايت.`,
}

export function FileUploadButton({
  kind,
  upload,
  onUploaded,
  disabled,
}: {
  kind: keyof typeof UPLOAD_LIMITS
  upload: (file: File) => Promise<string>
  onUploaded: (url: string) => Promise<void> | void
  disabled?: boolean
}) {
  const input = useRef<HTMLInputElement>(null)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const limits = UPLOAD_LIMITS[kind]

  async function handleFile(file: File | undefined) {
    if (!file) return
    setError(null)
    if (!(limits.types as readonly string[]).includes(file.type)) {
      setError(L.wrongType)
      return
    }
    if (file.size > limits.maxBytes) {
      setError(L.tooLarge(limits.maxBytes / (1024 * 1024)))
      return
    }
    setPending(true)
    try {
      await onUploaded(await upload(file))
    } catch (caught) {
      setError(toApiError(caught).message)
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="flex flex-col gap-1">
      <input
        ref={input}
        type="file"
        accept={limits.accept}
        className="sr-only"
        tabIndex={-1}
        onChange={(event) => {
          void handleFile(event.target.files?.[0])
          event.target.value = ""
        }}
      />
      <Button type="button" variant="outline" size="sm" className="self-start" disabled={disabled || pending} onClick={() => input.current?.click()}>
        {pending ? <Spinner /> : <UploadIcon />}
        {pending ? L.uploading : L.choose}
      </Button>
      <p className="text-xs text-muted-foreground">{kind === "image" ? L.imageHint : L.audioHint}</p>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}
