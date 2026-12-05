/**
 * @component GrandmaVoicesDialog, VoiceMessageFormDialog
 * @feature shared
 * @purpose «أصوات الجدة»: one grandma's voice recordings in one window. Each recording is a card with its title,
 *          a player and its state; «إضافة صوت» opens the form (upload or URL, title, active / inactive). The text
 *          says plainly that a grandma can have more than one recording.
 * @props grandma ({ id, name }), canEdit (grandmas.create_edit), onClose.
 * @data useGrandmaVoices / useSaveGrandmaVoice (shared/voice-messages).
 * @rules - Mounted by the caller only while open. List ← grandmas.view (the grandmas page already needs it).
 *        - No QR, no delete (none in the Swagger): turning a recording off hides it from customers.
 * @uses Dialog, Button, StatusBadge, FormDialog, TextField, SelectField, FileUploadButton, EmptyState, LoadingState, ErrorState
 * @used-by GrandmasPage
 */
import { MicIcon, PencilIcon, PlusIcon } from "lucide-react"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { cn } from "@/lib/utils"
import { EmptyState } from "@/shared/components/empty-state/EmptyState"
import { ErrorState } from "@/shared/components/error-state/ErrorState"
import { FileUploadButton } from "@/shared/components/file-upload/FileUploadButton"
import { FormDialog } from "@/shared/components/form-dialog/FormDialog"
import { SelectField } from "@/shared/components/form-fields/SelectField"
import { TextField } from "@/shared/components/form-fields/TextField"
import { LoadingState } from "@/shared/components/loading-state/LoadingState"
import { StatusBadge } from "@/shared/components/status-badge/StatusBadge"
import { isHttpUrl } from "@/shared/lib/url/http-url"
import { useGrandmaVoices, useSaveGrandmaVoice } from "@/shared/voice-messages/useGrandmaVoices"
import {
  voiceLabels as L,
  voiceStatusLabels,
  type VoiceMessage,
  type VoiceMessageStatus,
} from "@/shared/voice-messages/voice-messages"

type GrandmaRef = { id: string; name: string }

const statusOptions = (Object.keys(voiceStatusLabels) as VoiceMessageStatus[]).map((value) => ({
  value,
  label: voiceStatusLabels[value],
}))

function VoiceMessageFormDialog({
  grandma,
  message,
  onClose,
}: {
  grandma: GrandmaRef
  message: VoiceMessage | null
  onClose: () => void
}) {
  const voice = useSaveGrandmaVoice(grandma.id)
  const [title, setTitle] = useState(message?.title ?? "")
  const [audioUrl, setAudioUrl] = useState(message?.audio_url ?? "")
  const [status, setStatus] = useState<VoiceMessageStatus>(message?.status ?? "active")
  const [error, setError] = useState<string>()
  const url = audioUrl.trim()

  return (
    <FormDialog
      title={message ? L.editTitle : L.addTitle}
      description={L.formDescription(grandma.name)}
      onClose={onClose}
      onSubmit={async () => {
        if (!isHttpUrl(url)) {
          setError(L.audioUrlInvalid)
          return false
        }
        await voice.save({ id: message?.id ?? null, body: { audio_url: url, title: title.trim() || null, status } })
      }}
    >
      <TextField
        label={L.title}
        description={L.titleHint}
        apiField="title"
        maxLength={200}
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />
      <FileUploadButton
        kind="audio"
        upload={voice.upload}
        onUploaded={(uploaded) => {
          setAudioUrl(uploaded)
          setError(undefined)
        }}
      />
      {isHttpUrl(url) && <audio controls preload="none" src={url} className="h-10 w-full" />}
      <TextField
        label={L.audioUrl}
        apiField="audio_url"
        required
        dir="ltr"
        value={audioUrl}
        error={error}
        onChange={(e) => {
          setAudioUrl(e.target.value)
          setError(undefined)
        }}
      />
      <SelectField
        label={L.status}
        apiField="status"
        required
        options={statusOptions}
        value={status}
        onValueChange={(value) => setStatus(value as VoiceMessageStatus)}
      />
    </FormDialog>
  )
}

function VoiceCard({ message, canEdit, onEdit }: { message: VoiceMessage; canEdit: boolean; onEdit: () => void }) {
  const active = message.status === "active"
  return (
    <li
      className={cn(
        "flex flex-col gap-3 rounded-2xl border border-[var(--brand-stroke)] bg-[var(--brand-paper)] p-3 sm:p-4",
        !active && "opacity-75"
      )}
    >
      <div className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className={cn(
            "grid size-10 shrink-0 place-items-center rounded-full",
            active ? "bg-primary text-primary-foreground" : "bg-[var(--brand-cream)] text-muted-foreground"
          )}
        >
          <MicIcon className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate font-bold">{message.title ?? L.untitled}</p>
          <StatusBadge label={voiceStatusLabels[message.status]} tone={active ? "success" : "neutral"} />
        </div>
        {canEdit && (
          <Button variant="ghost" size="sm" onClick={onEdit}>
            <PencilIcon />
            {L.edit}
          </Button>
        )}
      </div>
      <audio controls preload="none" src={message.audio_url} className="h-10 w-full" />
    </li>
  )
}

export function GrandmaVoicesDialog({
  grandma,
  canEdit,
  onClose,
}: {
  grandma: GrandmaRef
  canEdit: boolean
  onClose: () => void
}) {
  const voices = useGrandmaVoices(grandma.id)
  const [form, setForm] = useState<{ message: VoiceMessage | null } | null>(null)
  const list = voices.data ?? []

  let body
  if (voices.isLoading) body = <LoadingState className="min-h-40" />
  else if (voices.error)
    body = (
      <ErrorState
        kind={voices.error.kind}
        description={voices.error.message}
        onRetry={voices.refetch}
        isRetrying={voices.isRetrying}
      />
    )
  else if (list.length === 0)
    body = (
      <EmptyState
        icon={MicIcon}
        title={L.empty}
        description={canEdit ? L.emptyHint : undefined}
        action={
          canEdit ? (
            <Button onClick={() => setForm({ message: null })}>
              <PlusIcon />
              {L.add}
            </Button>
          ) : undefined
        }
      />
    )
  else
    body = (
      <ul className="m-stagger flex flex-col gap-3">
        {list.map((message) => (
          <VoiceCard key={message.id} message={message} canEdit={canEdit} onEdit={() => setForm({ message })} />
        ))}
      </ul>
    )

  return (
    <>
      <Dialog open onOpenChange={(open) => !open && onClose()}>
        <DialogContent className="flex max-h-[90svh] flex-col sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex flex-wrap items-center gap-2">
              {L.dialogTitle(grandma.name)}
              {voices.data && (
                <span className="rounded-full bg-[var(--brand-cream)] px-2.5 py-0.5 text-xs font-normal text-[var(--brand-text-soft)]">
                  {L.count(list.length)}
                </span>
              )}
            </DialogTitle>
            <DialogDescription>{L.dialogDescription}</DialogDescription>
          </DialogHeader>
          <div className="-mx-1 min-h-0 flex-1 overflow-y-auto px-1">{body}</div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={onClose}>
              {L.close}
            </Button>
            {canEdit && list.length > 0 && (
              <Button onClick={() => setForm({ message: null })}>
                <PlusIcon />
                {L.addAnother}
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {form && <VoiceMessageFormDialog grandma={grandma} message={form.message} onClose={() => setForm(null)} />}
    </>
  )
}
