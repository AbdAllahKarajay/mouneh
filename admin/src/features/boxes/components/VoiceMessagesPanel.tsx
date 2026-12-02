/**
 * @component VoiceMessagesPanel, VoiceMessageFormDialog
 * @feature boxes
 * @purpose Grandma voice messages (several per grandma): pick a grandma, list her messages
 *          (title, recording, active / inactive), add / edit a recording (upload or URL).
 * @data useGrandmaOptions, useVoiceMessages; saves with useSaveVoiceMessage
 *       (POST /admin/grandmas/{id}/voice-messages, PUT /admin/voice-messages/{id}).
 * @rules - Swagger permissions: list ← grandmas.view, add / edit ← grandmas.create_edit (§12 Q13).
 *        - No QR in the dashboard (Farah, 2026-12-01).
 *        - Audio: upload (POST /admin/uploads/audio → stable URL) or a direct http(s) URL.
 * @uses DataTable, SelectField, FormDialog, TextField, SelectField, StatusBadge, usePermission
 * @used-by BoxesPage
 */
import { MicIcon, PencilIcon, PlusIcon } from "lucide-react"
import { useMemo, useState } from "react"

import { PERMISSIONS } from "@/app/config/permissions-config"
import { Button } from "@/components/ui/button"
import { FileUploadButton } from "@/features/boxes/components/FileUploadButton"
import { useSaveVoiceMessage, useVoiceMessages } from "@/features/boxes/hooks/useBoxes"
import { boxesLabels, voiceStatusLabels } from "@/features/boxes/labels"
import type { VoiceMessage, VoiceMessageStatus } from "@/features/boxes/types/box.types"
import { DataTable } from "@/shared/components/data-table/DataTable"
import { DataTableRowActions } from "@/shared/components/data-table/DataTableRowActions"
import { createDataTableColumnHelper } from "@/shared/components/data-table/data-table-features"
import { EmptyState } from "@/shared/components/empty-state/EmptyState"
import { FormDialog } from "@/shared/components/form-dialog/FormDialog"
import { SelectField } from "@/shared/components/form-fields/SelectField"
import { TextField } from "@/shared/components/form-fields/TextField"
import { StatusBadge } from "@/shared/components/status-badge/StatusBadge"
import { useUrlParam } from "@/shared/hooks/useListParams"
import { usePermission } from "@/shared/hooks/usePermission"
import { displayValue } from "@/shared/lib/format/date"
import { useGrandmaOptions } from "@/shared/lib/reference/reference-data"
import { isHttpUrl } from "@/shared/lib/url/http-url"
import { parseId } from "@/shared/lib/url/param-parsers"

const L = boxesLabels.voice
const col = createDataTableColumnHelper<VoiceMessage>()
const statusOptions = (Object.keys(voiceStatusLabels) as VoiceMessageStatus[]).map((value) => ({ value, label: voiceStatusLabels[value] }))

function VoiceMessageFormDialog({
  grandmaId,
  message,
  onClose,
}: {
  grandmaId: string
  message: VoiceMessage | null
  onClose: () => void
}) {
  const voice = useSaveVoiceMessage(grandmaId)
  const [title, setTitle] = useState(message?.title ?? "")
  const [audioUrl, setAudioUrl] = useState(message?.audio_url ?? "")
  const [status, setStatus] = useState<VoiceMessageStatus>(message?.status ?? "active")
  const [error, setError] = useState<string>()

  return (
    <FormDialog
      title={message ? L.editTitle : L.addTitle}
      description={L.formDescription}
      onClose={onClose}
      onSubmit={async () => {
        const url = audioUrl.trim()
        if (!isHttpUrl(url)) {
          setError(L.audioUrlInvalid)
          return false
        }
        await voice.save({ id: message?.id ?? null, body: { audio_url: url, title: title.trim() || null, status } })
      }}
    >
      <TextField label={L.title} apiField="title" maxLength={200} value={title} onChange={(e) => setTitle(e.target.value)} />
      <FileUploadButton
        kind="audio"
        upload={voice.upload}
        onUploaded={(url) => {
          setAudioUrl(url)
          setError(undefined)
        }}
      />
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
      <SelectField label={L.status} apiField="status" required options={statusOptions} value={status} onValueChange={(value) => setStatus(value as VoiceMessageStatus)} />
    </FormDialog>
  )
}

export function VoiceMessagesPanel() {
  const { can } = usePermission()
  const canView = can(PERMISSIONS.grandmasView)
  const canEdit = can(PERMISSIONS.grandmasCreateEdit)
  const grandmas = useGrandmaOptions(canView)
  const [grandmaId, setGrandmaId] = useUrlParam<string>("grandma", parseId)
  const messages = useVoiceMessages(canView ? grandmaId : null)
  const [dialog, setDialog] = useState<{ message: VoiceMessage | null } | null>(null)

  const columns = useMemo(
    () =>
      col.columns([
        col.accessor("title", { header: L.title, enableSorting: false, cell: ({ getValue }) => displayValue(getValue()) }),
        col.accessor("audio_url", {
          header: L.audio,
          enableSorting: false,
          cell: ({ getValue }) => <audio controls preload="none" src={getValue()} className="h-8 max-w-56" />,
        }),
        col.accessor("status", {
          header: L.status,
          enableSorting: false,
          cell: ({ getValue }) => (
            <StatusBadge label={voiceStatusLabels[getValue()]} tone={getValue() === "active" ? "success" : "neutral"} />
          ),
        }),
        ...(canEdit
          ? [
              col.display({
                id: "actions",
                header: () => <span className="sr-only">{L.edit}</span>,
                cell: ({ row }) => (
                  <DataTableRowActions actions={[{ label: L.edit, icon: PencilIcon, onSelect: () => setDialog({ message: row.original }) }]} />
                ),
              }),
            ]
          : []),
      ]),
    [canEdit]
  )

  if (!canView) return <EmptyState icon={MicIcon} title={L.noAccess} />

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end gap-3">
        <SelectField
          label={L.pickGrandma}
          description={L.pickGrandmaHint}
          options={(grandmas.data ?? []).map((g) => ({ value: g.id, label: g.name }))}
          value={grandmaId ?? undefined}
          error={grandmas.error?.message}
          onValueChange={(value) => setGrandmaId(value)}
        />
        {canEdit && grandmaId && (
          <Button size="sm" onClick={() => setDialog({ message: null })}>
            <PlusIcon />
            {L.add}
          </Button>
        )}
      </div>
      {grandmaId && (
        <DataTable
          columns={columns}
          data={messages.data ?? []}
          getRowId={(message) => message.id}
          isLoading={messages.isLoading}
          isFetching={messages.isFetching}
          error={messages.error}
          onRetry={messages.refetch}
          emptyIcon={MicIcon}
          emptyTitle={L.empty}
        />
      )}
      {dialog && grandmaId && (
        <VoiceMessageFormDialog grandmaId={grandmaId} message={dialog.message} onClose={() => setDialog(null)} />
      )}
    </div>
  )
}
