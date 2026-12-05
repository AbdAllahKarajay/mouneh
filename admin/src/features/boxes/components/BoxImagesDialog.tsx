/**
 * @component BoxImagesDialog
 * @feature boxes
 * @purpose List, add (by URL) and remove a box's images.
 * @props boxId, boxName, onClose.
 * @data useBox for the current images; useBoxImages: POST / DELETE /admin/products/{id}/images.
 * @rules - Upload: POST /admin/uploads/images returns a stable URL, then it is attached with
 *          POST /admin/products/{id}/images. A direct http(s) URL can also be added.
 *        - After each change the box is reloaded from the Backend (no local list editing).
 * @uses Dialog, TextField, Button, FileUploadButton, useBox, useBoxImages
 * @used-by BoxesPage
 */
import { PlusIcon, Trash2Icon } from "lucide-react"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { FileUploadButton } from "@/shared/components/file-upload/FileUploadButton"
import { useBox, useBoxImages } from "@/features/boxes/hooks/useBoxes"
import { boxesLabels } from "@/features/boxes/labels"
import { ErrorState } from "@/shared/components/error-state/ErrorState"
import { TextField } from "@/shared/components/form-fields/TextField"
import { LoadingState } from "@/shared/components/loading-state/LoadingState"
import { toApiError } from "@/shared/lib/api/api-error"
import { isHttpUrl } from "@/shared/lib/url/http-url"

const L = boxesLabels.images

export function BoxImagesDialog({
  boxId,
  boxName,
  onClose,
}: {
  boxId: string
  boxName: string
  onClose: () => void
}) {
  const box = useBox(boxId)
  const images = useBoxImages(boxId)
  const [url, setUrl] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  async function run(action: () => Promise<unknown>) {
    setError(null)
    setPending(true)
    try {
      await action()
      return true
    } catch (caught) {
      const apiError = toApiError(caught)
      setError(apiError.fieldErrors.image_url ?? apiError.message)
      return false
    } finally {
      setPending(false)
    }
  }

  async function add() {
    const value = url.trim()
    if (!isHttpUrl(value)) {
      setError(L.urlInvalid)
      return
    }
    if (await run(() => images.add(value))) setUrl("")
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
                  onClick={() => run(() => images.remove(image.id))}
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
          upload={images.upload}
          onUploaded={async (imageUrl) => {
            await run(() => images.add(imageUrl))
          }}
        />
        <div className="flex items-end gap-2">
          <TextField label={L.url} dir="ltr" className="flex-1" value={url}
            disabled={pending}
            onChange={(e) => {
              setUrl(e.target.value)
              setError(null)
            }} />
          <Button type="button" disabled={pending || !url.trim()} onClick={add}>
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
