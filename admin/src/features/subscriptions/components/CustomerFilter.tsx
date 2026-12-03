import { ContactRoundIcon, SearchIcon } from "lucide-react"
import { useMemo, useState, type FormEvent, type ReactNode } from "react"

import { PERMISSIONS } from "@/app/config/permissions-config"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { useCustomerSearch } from "@/features/subscriptions/hooks/useSubscriptions"
import { subscriptionLabels as labels } from "@/features/subscriptions/labels"
import type { CustomerOption } from "@/features/subscriptions/types/subscription.types"
import { DataTable } from "@/shared/components/data-table/DataTable"
import { createDataTableColumnHelper } from "@/shared/components/data-table/data-table-features"
import { TextField } from "@/shared/components/form-fields/TextField"
import { usePermission } from "@/shared/hooks/usePermission"
import { parseId } from "@/shared/lib/url/param-parsers"

const L = labels.customer
const column = createDataTableColumnHelper<CustomerOption>()
const customerName = (customer: CustomerOption) => `${customer.first_name} ${customer.last_name}`.trim()

function CustomerPicker({ onChoose, onClose }: { onChoose: (customer: CustomerOption) => void; onClose: () => void }) {
  const list = useCustomerSearch()
  const columns = useMemo(() => column.columns([
    column.display({
      id: "name",
      header: L.name,
      cell: ({ row: { original: customer } }) => (
        <Button type="button" variant="link" className="px-0" onClick={() => onChoose(customer)}>
          {customerName(customer) || `#${customer.id}`}
        </Button>
      ),
    }),
    column.accessor("phone", { header: L.phone, cell: ({ getValue }) => <bdi>{getValue()}</bdi> }),
  ]), [onChoose])
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-lg">
        <DialogHeader className="pe-8">
          <DialogTitle>{L.choose}</DialogTitle>
          <DialogDescription>{L.search}</DialogDescription>
        </DialogHeader>
        <DataTable
          columns={columns} data={list.data?.data ?? []} getRowId={(row) => row.id}
          isLoading={list.isLoading} isFetching={list.isFetching} error={list.error}
          onRetry={list.refetch} isRetrying={list.isRetrying}
          search={{ ...list.search, placeholder: L.search }} emptyIcon={ContactRoundIcon} emptyTitle={L.empty}
          pagination={list.data && {
            page: list.page, pageSize: list.data.meta.limit, total: list.data.meta.total, onPageChange: list.setPage,
          }}
        />
      </DialogContent>
    </Dialog>
  )
}

function CustomerIdForm({ id, onApply, children }: {
  id?: string
  onApply: (id?: string) => void
  children?: ReactNode
}) {
  const [value, setValue] = useState(id ?? "")
  const [error, setError] = useState<string>()
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const input = value.trim()
    const parsed = parseId(input)
    if (input && !parsed) {
      setError(labels.invalidId)
      return
    }
    onApply(parsed)
  }
  return (
    <form className="flex flex-wrap items-end gap-2" onSubmit={submit} noValidate>
      <TextField label={L.id} dir="ltr" inputMode="numeric" value={value} error={error} onChange={(event) => {
        setValue(event.target.value)
        setError(undefined)
      }} />
      <Button type="submit" variant="outline"><SearchIcon />{L.filter}</Button>
      {children}
    </form>
  )
}

export function CustomerFilter({ id, onChange }: { id?: string; onChange: (id?: string) => void }) {
  const { can } = usePermission()
  const canSearch = can(PERMISSIONS.customersView)
  const [open, setOpen] = useState(false)
  const [selected, setSelected] = useState<CustomerOption>()
  return (
    <div className="flex flex-col gap-2">
      <CustomerIdForm key={id ?? ""} id={id} onApply={onChange}>
        {canSearch && <Button variant="outline" type="button" onClick={() => setOpen(true)}>{L.choose}</Button>}
        {id && <Button type="button" variant="ghost" onClick={() => onChange()}>{labels.reset}</Button>}
      </CustomerIdForm>
      {canSearch && selected?.id === id && selected && <p className="text-sm text-muted-foreground">{customerName(selected)}</p>}
      {canSearch && open && (
        <CustomerPicker onClose={() => setOpen(false)} onChoose={(customer) => {
          setSelected(customer)
          onChange(customer.id)
          setOpen(false)
        }} />
      )}
    </div>
  )
}
