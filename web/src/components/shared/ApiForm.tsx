import { useState, type FormEvent, type ReactNode } from "react"
import { apiErrorMessage } from "@/api/contract"
import { Button } from "@/components/ui/button"
import { Container } from "@/components/shared/Container"
import { Input } from "@/components/ui/input"

export function ServicePage({ title, children }: { title: string; children: ReactNode }) {
  return <Container className="grid gap-5 py-8">
    <h1 className="text-3xl font-bold text-brand-burgundy">{title}</h1>
    {children}
  </Container>
}

export function ApiForm({ action, children, label = "حفظ", disabled = false }: {
  action: (data: FormData) => Promise<unknown>
  children?: ReactNode
  label?: string
  disabled?: boolean
}) {
  const [pending, setPending] = useState(false)
  const [message, setMessage] = useState("")
  const [failed, setFailed] = useState(false)
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending || disabled) return
    const values = new FormData(event.currentTarget)
    setPending(true)
    setMessage("")
    try {
      await action(values)
      setFailed(false)
      setMessage("تم تنفيذ العملية.")
    } catch (error) {
      setFailed(true)
      setMessage(apiErrorMessage(error))
    } finally {
      setPending(false)
    }
  }

  return <form className="grid max-w-xl gap-3 rounded-xl border border-brand-sand bg-brand-cream p-4" onSubmit={(event) => void submit(event)}>
    <fieldset disabled={pending || disabled} className="grid gap-3">
      {children}
      <Button type="submit">{pending ? "جاري التنفيذ…" : label}</Button>
    </fieldset>
    {message && <p role={failed ? "alert" : "status"}>{message}</p>}
  </form>
}

export function Field({ label, name, type = "text", required = true, defaultValue, min, max, step, pattern }: {
  label: string
  name: string
  type?: string
  required?: boolean
  defaultValue?: string | number
  min?: number
  max?: number
  step?: number | string
  pattern?: string
}) {
  return <label className="grid gap-1">{label}<Input name={name} type={type} required={required} defaultValue={defaultValue} min={min} max={max} step={step} pattern={pattern} /></label>
}

