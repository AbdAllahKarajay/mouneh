/**
 * @component BoxImagesDialog
 * @feature boxes
 * @purpose List, add (by URL) and remove a box's images.
 * @props boxId, boxName, onClose, onChanged (reload the list).
 * @data boxesApi.get for the current images; POST / DELETE /admin/products/{id}/images.
 * @rules - Upload: POST /admin/uploads/images returns a stable URL, then it is attached with
 *          POST /admin/products/{id}/images. A direct https URL can also be added.
 *        - After each change the box is reloaded from the Backend (no local list editing).
 * @uses Dialog, TextField, Button, FileUploadButton, useApiQuery, boxesApi
 * @used-by BoxesPage
 */
import { PlusIcon, Trash2Icon } from "lucide-react"
import { useCallback, useState } from "react"

import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { boxesApi } from "@/features/boxes/api/boxes.api"
import { FileUploadButton } from "@/features/boxes/components/FileUploadButton"
import { boxesLabels } from "@/features/boxes/labels"
import { ErrorState } from "@/shared/components/error-state/ErrorState"
import { TextField } from "@/shared/components/form-fields/TextField"
import { LoadingState } from "@/shared/components/loading-state/LoadingState"
import { useApiQuery } from "@/shared/hooks/useApiQuery"
import { toApiError } from "@/shared/lib/api/api-error"

const L = boxesLabels.images

export function BoxImagesDialog({
  boxId,
  boxName,
  onClose,
  onChanged,
}: {
  boxId: string
  boxName: string
  onClose: () => void
  onChanged: () => void
}) {
  const fetcher = useCallback((signal: AbortSignal) => boxesApi.get(boxId, signal), [boxId])
  const box = useApiQuery(`box:${boxId}:images`, fetcher, { keepPreviousData: true })
  const [url, setUrl] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  async function run(action: () => Promise<unknown>) {
    setError(null)
    setPending(true)
    try {
      await action()
      box.refetch()
      onChanged()
      return true
    } catch (caught) {
      setError(toApiError(caught).message)
      return false
    } finally {
      setPending(false)
    }
  }

  async function add() {
    const value = url.trim()
    if (!/^https:\/\/\S+$/.test(value)) {
      setError(L.urlInvalid)
      return
    }
    if (await run(() => boxesApi.addImage(boxId, value))) setUrl("")
  }

  return (
    <Dialog open onOpenChange={(open) => !open && !pending && onClose()}>
      <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{L.title(boxName)}</DialogTitle>
          <DialogDescription>{L.description}</DialogDescription>
        </DialogHeader>
        {box.error && !box.data ? (
          <ErrorState description={box.error.message} onRetry={box.refetch} />
        ) : !box.data ? (
          <LoadingState className="min-h-24" />
        ) : box.data.images.length === 0 ? (
          <p className="text-sm text-muted-foreground">{L.empty}</p>
        ) : (
          <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {box.data.images.map((image) => (
              <li key={image.id} className="relative overflow-hidden rounded-md border">
                <img src={image.image_url} alt="" className="aspect-square w-full bg-muted object-cover" loading="lazy" />
                <Button
                  type="button"
                  variant="destructive"
                  size="icon-xs"
                  className="absolute end-1 top-1"
                  aria-label={L.remove}
                  disabled={pending}
                  onClick={() => run(() => boxesApi.removeImage(boxId, image.id))}
                >
                  <Trash2Icon />
                </Button>
              </li>
            ))}
          </ul>
        )}
        <FileUploadButton
          kind="image"
          disabled={pending}
          upload={boxesApi.uploadImage}
          onUploaded={async (imageUrl) => {
            await run(() => boxesApi.addImage(boxId, imageUrl))
          }}
        />
        <div className="flex items-end gap-2">
          <TextField label={L.url} dir="ltr" className="flex-1" value={url} disabled={pending} onChange={(e) => setUrl(e.target.value)} />
          <Button type="button" disabled={pending} onClick={add}>
            <PlusIcon />
            {L.add}
          </Button>
        </div>
        {error && (
          <p role="alert" className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {error}
          </p>
        )}
        <DialogFooter>
          <Button variant="outline" disabled={pending} onClick={onClose}>
            {L.close}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
