import { ExternalLinkIcon, PencilIcon, PlusIcon, Trash2Icon } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ProductPhoto } from "@/features/products/components/ProductDisplay"
import { useProductImages } from "@/features/products/hooks/useProducts"
import { productLabels } from "@/features/products/labels"
import type { Product, ProductImage } from "@/features/products/types/product.types"
import { ConfirmDialog } from "@/shared/components/confirm-dialog/ConfirmDialog"
import { FormDialog } from "@/shared/components/form-dialog/FormDialog"
import { TextField } from "@/shared/components/form-fields/TextField"
import { isHttpUrl } from "@/shared/lib/url/http-url"

const L = productLabels.images
const imageTypes = ["image/jpeg", "image/png", "image/webp"]
const maxBytes = 5 * 1024 * 1024

type ImageAction = { kind: "add" } | { kind: "replace" | "remove"; image: ProductImage }

function ProductImageForm({ product, image, onClose }: {
  product: Product
  image?: ProductImage
  onClose: () => void
}) {
  const images = useProductImages(product.id)
  const [url, setUrl] = useState("")
  const [urlPreview, setUrlPreview] = useState("")
  const [file, setFile] = useState<File>()
  const [preview, setPreview] = useState<string>()
  const [fileError, setFileError] = useState<string>()
  const [urlError, setUrlError] = useState<string>()
  const uploadedUrl = useRef<string>(undefined)

  useEffect(() => {
    if (preview) return () => URL.revokeObjectURL(preview)
  }, [preview])

  function chooseFile(next?: File) {
    setFile(undefined)
    setPreview(undefined)
    setFileError(undefined)
    uploadedUrl.current = undefined
    if (!next) return
    if (!imageTypes.includes(next.type)) {
      setFileError(L.invalidType)
      return
    }
    if (next.size === 0 || next.size > maxBytes) {
      setFileError(L.invalidSize)
      return
    }
    setUrl("")
    setUrlPreview("")
    setUrlError(undefined)
    setFile(next)
    setPreview(URL.createObjectURL(next))
  }

  async function submit() {
    const directUrl = url.trim()
    if (!file && !isHttpUrl(directUrl)) {
      setUrlError(L.invalidUrl)
      return false
    }
    if (file && !uploadedUrl.current) uploadedUrl.current = await images.upload(file)
    await images.save({ url: uploadedUrl.current ?? directUrl, replacedId: image?.id })
    toast.success(image ? L.replaced : L.added)
  }

  return (
    <FormDialog
      title={image ? L.replace : L.add}
      description={image ? L.replaceHint : L.addHint}
      submitLabel={image ? L.replace : L.add}
      submitDisabled={Boolean(fileError) && !url.trim()}
      onClose={onClose}
      onSubmit={submit}
    >
      <ProductPhoto src={preview ?? (urlPreview || image?.image_url)} alt={product.name} className="mx-auto w-32" />
      <TextField
        label={L.file}
        description={L.fileHint}
        type="file"
        accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
        error={fileError}
        onChange={(event) => {
          chooseFile(event.target.files?.[0])
          // Keep the accepted File in form state and allow picking the same file again.
          event.target.value = ""
        }}
      />
      {file && <p className="text-sm break-all text-muted-foreground"><bdi>{file.name}</bdi></p>}
      <TextField
        label={L.url}
        apiField="image_url"
        dir="ltr"
        inputMode="url"
        value={url}
        error={urlError}
        onChange={(event) => {
          chooseFile()
          setUrl(event.target.value)
          setUrlError(undefined)
        }}
        onBlur={(event) => setUrlPreview(event.target.value.trim())}
      />
    </FormDialog>
  )
}

export function ProductImages({ product, canEdit }: { product: Product; canEdit: boolean }) {
  const [action, setAction] = useState<ImageAction | null>(null)
  const images = useProductImages(product.id)

  return (
    <Card>
      <CardHeader>
        <CardTitle>{L.title}</CardTitle>
        {canEdit && (
          <CardAction>
            <Button size="sm" variant="outline" onClick={() => setAction({ kind: "add" })}>
              <PlusIcon />{L.add}
            </Button>
          </CardAction>
        )}
      </CardHeader>
      <CardContent>
        {product.images.length === 0 ? (
          <div className="flex items-center gap-3 text-sm text-muted-foreground">
            <ProductPhoto alt="" className="size-14" />{L.empty}
          </div>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {product.images.map((image, index) => (
              <li key={image.id} className="overflow-hidden rounded-lg border">
                <ProductPhoto src={image.image_url} alt={product.name} className="max-h-44 w-full rounded-none" />
                <div className="flex flex-wrap items-center justify-between gap-1 p-2">
                  <span className="text-xs text-muted-foreground">{index === 0 ? L.first : ""}</span>
                  <div className="flex gap-1">
                    {isHttpUrl(image.image_url) && (
                      <Button asChild variant="ghost" size="icon-sm">
                        <a href={image.image_url} target="_blank" rel="noreferrer" aria-label={L.open}><ExternalLinkIcon /></a>
                      </Button>
                    )}
                    {canEdit && (
                      <>
                        <Button variant="ghost" size="icon-sm" aria-label={L.replace} onClick={() => setAction({ kind: "replace", image })}>
                          <PencilIcon />
                        </Button>
                        <Button variant="ghost" size="icon-sm" className="text-destructive" aria-label={L.remove} onClick={() => setAction({ kind: "remove", image })}>
                          <Trash2Icon />
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
      {canEdit && (action?.kind === "add" || action?.kind === "replace") && (
        <ProductImageForm product={product} image={action.kind === "replace" ? action.image : undefined} onClose={() => setAction(null)} />
      )}
      {canEdit && action?.kind === "remove" && (
        <ConfirmDialog
          open
          onOpenChange={(open) => !open && setAction(null)}
          title={L.remove}
          description={L.removeHint}
          confirmLabel={L.remove}
          destructive
          onConfirm={async () => { await images.remove(action.image.id) }}
        />
      )}
    </Card>
  )
}
