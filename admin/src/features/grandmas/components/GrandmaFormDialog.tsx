import { useState } from "react"
import { z } from "zod"

import { GrandmaPhoto } from "@/features/grandmas/components/GrandmaIdentity"
import { parseGrandmaStatus, useSaveGrandma } from "@/features/grandmas/hooks/useGrandmas"
import { grandmasLabels as L, grandmaStatusOptions } from "@/features/grandmas/labels"
import type { Grandma, GrandmaInput } from "@/features/grandmas/types/grandma.types"
import { grandmaInputSchema } from "@/features/grandmas/validation/grandma.schema"
import { FormDialog } from "@/shared/components/form-dialog/FormDialog"
import { SelectField } from "@/shared/components/form-fields/SelectField"
import { TextareaField } from "@/shared/components/form-fields/TextareaField"
import { TextField } from "@/shared/components/form-fields/TextField"

type FormValues = Required<GrandmaInput>
type FormErrors = Partial<Record<keyof FormValues, string[]>>

function initialValues(grandma: Grandma | null): FormValues {
  return {
    name: grandma?.name ?? "",
    status: grandma?.status ?? "pending",
    image_url: grandma?.image_url ?? "",
    bio: grandma?.bio ?? "",
    story: grandma?.story ?? "",
    admin_phone: grandma?.admin_phone ?? "",
    // PostgreSQL time values can include seconds in the read response.
    order_hours_from: grandma?.order_hours_from?.slice(0, 5) ?? "",
    order_hours_to: grandma?.order_hours_to?.slice(0, 5) ?? "",
  }
}

export function GrandmaFormDialog({
  grandma,
  canChangeStatus,
  onClose,
}: {
  grandma: Grandma | null
  canChangeStatus: boolean
  onClose: () => void
}) {
  const [initial] = useState(() => initialValues(grandma))
  const [values, setValues] = useState(initial)
  const [previewUrl, setPreviewUrl] = useState(initial.image_url)
  const [errors, setErrors] = useState<FormErrors>({})
  const save = useSaveGrandma(grandma?.id ?? null)

  function setField<K extends keyof FormValues>(field: K, value: FormValues[K]) {
    setValues((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
  }

  function changed(field: Exclude<keyof FormValues, "name" | "status">) {
    const value = values[field].trim()
    // The API leaves omitted fields unchanged. Empty strings can clear bio and story.
    return value !== initial[field].trim() ? value : undefined
  }

  async function submit() {
    const result = grandmaInputSchema.safeParse({
      name: values.name,
      status: values.status,
      image_url: changed("image_url"),
      bio: changed("bio"),
      story: changed("story"),
      admin_phone: changed("admin_phone"),
      order_hours_from: changed("order_hours_from"),
      order_hours_to: changed("order_hours_to"),
    })
    if (!result.success) {
      setErrors(z.flattenError(result.error).fieldErrors)
      return false
    }

    await save.run(result.data)
  }

  return (
    <FormDialog title={grandma ? L.edit : L.add} description={L.description} onClose={onClose} onSubmit={submit} wide>
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label={L.name}
          apiField="name"
          required
          value={values.name}
          error={errors.name?.[0]}
          onChange={(event) => setField("name", event.target.value)}
        />
        <SelectField
          label={L.status}
          apiField="status"
          required
          options={grandmaStatusOptions}
          value={values.status}
          disabled={grandma !== null || save.isPending}
          description={grandma && canChangeStatus ? L.editStatusHint : undefined}
          error={errors.status?.[0]}
          onValueChange={(value) => {
            const status = parseGrandmaStatus(value)
            if (status) setField("status", status)
          }}
        />
      </div>

      <div className="flex items-start gap-3">
        <GrandmaPhoto url={previewUrl} large />
        <div className="min-w-0 flex-1">
          <TextField
            label={L.image}
            apiField="image_url"
            description={L.imageHint}
            dir="ltr"
            inputMode="url"
            value={values.image_url}
            error={errors.image_url?.[0]}
            onChange={(event) => setField("image_url", event.target.value)}
            onBlur={(event) => setPreviewUrl(event.target.value.trim())}
          />
        </div>
      </div>

      <TextareaField
        label={L.bio}
        apiField="bio"
        rows={2}
        value={values.bio}
        error={errors.bio?.[0]}
        onChange={(event) => setField("bio", event.target.value)}
      />
      <TextareaField
        label={L.story}
        apiField="story"
        rows={3}
        value={values.story}
        error={errors.story?.[0]}
        onChange={(event) => setField("story", event.target.value)}
      />
      <TextField
        label={L.phone}
        apiField="admin_phone"
        type="tel"
        dir="ltr"
        value={values.admin_phone}
        error={errors.admin_phone?.[0]}
        onChange={(event) => setField("admin_phone", event.target.value)}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label={L.from}
          apiField="order_hours_from"
          type="time"
          dir="ltr"
          value={values.order_hours_from}
          error={errors.order_hours_from?.[0]}
          onChange={(event) => setField("order_hours_from", event.target.value)}
        />
        <TextField
          label={L.to}
          apiField="order_hours_to"
          type="time"
          dir="ltr"
          value={values.order_hours_to}
          error={errors.order_hours_to?.[0]}
          onChange={(event) => setField("order_hours_to", event.target.value)}
        />
      </div>
    </FormDialog>
  )
}
