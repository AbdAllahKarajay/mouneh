/**
 * @page ProfilePage
 * @feature account
 * @purpose «معلومات حسابك»: first name, last name, phone and the three actions.
 * @data GET /me (the stored session user is shown meanwhile and if it fails) · accountApi through the dialogs.
 * @used-by router (/account)
 * @spec concept §3.9-أ · Figma «الحساب الشخصي»
 */
import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { LockKeyhole, Pencil, PhoneCall, User as UserIcon, type LucideIcon } from "lucide-react"
import { QUERY_POLICY, queryKeys } from "@/shared/api"
import { useAuth } from "@/shared/auth"
import { Notice } from "@/shared/ui/Notice"
import { accountApi } from "../api"
import { EditProfileDialog, PasswordDialog, PhoneDialog } from "../components/ProfileDialogs"
import { ACCOUNT_LABELS } from "../labels"

const L = ACCOUNT_LABELS.info

type Action = "edit" | "phone" | "password"

const ACTIONS: { id: Action; label: string; icon: LucideIcon }[] = [
  { id: "edit", label: L.edit, icon: Pencil },
  { id: "phone", label: L.changePhone, icon: PhoneCall },
  { id: "password", label: L.changePassword, icon: LockKeyhole },
]

export function ProfilePage() {
  const { user: sessionUser } = useAuth()
  const [action, setAction] = useState<Action | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const profile = useQuery({
    ...QUERY_POLICY.account,
    queryKey: queryKeys.me(sessionUser?.id),
    queryFn: ({ signal }) => accountApi.profile(signal),
  })
  const user = profile.data ?? sessionUser
  if (!user) return null

  const dialog = {
    onClose: () => setAction(null),
    onSaved: (text: string) => {
      setAction(null)
      setMessage(text)
      void profile.refetch()
    },
  }

  return (
    <section aria-labelledby="account-info" className="rounded-[22px] border border-(--b-stroke) bg-brand-cream p-4">
      <h1 id="account-info" className="flex items-center gap-3.5 text-[22px] leading-none font-bold text-brand-burgundy">
        <span aria-hidden="true" className="h-[54px] w-1 rounded-full bg-brand-burgundy" />
        <span className="grid size-[54px] place-items-center rounded-[14px] bg-brand-sand">
          <UserIcon className="size-6" strokeWidth={1.6} aria-hidden="true" />
        </span>
        {L.title}
      </h1>
      {message && (
        <Notice tone="olive" className="mt-4">
          <span role="status">{message}</span>
        </Notice>
      )}
      <dl className="mt-4 grid gap-[18px] sm:grid-cols-3">
        <Tile label={L.firstName} value={user.first_name} />
        <Tile label={L.lastName} value={user.last_name} />
        <Tile label={L.phone} value={<span dir="ltr">{user.phone}</span>} />
      </dl>
      <div className="mt-4 grid gap-[22px] border-t border-(--b-stroke) pt-6 sm:grid-cols-3">
        {ACTIONS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => {
              setMessage(null)
              setAction(id)
            }}
            className="flex h-[52px] items-center justify-center gap-3 rounded-full border border-brand-burgundy text-base leading-none font-light text-brand-burgundy transition-colors outline-none hover:bg-brand-burgundy hover:text-brand-cream focus-visible:ring-2 focus-visible:ring-brand-orange"
          >
            <Icon className="size-[22px]" strokeWidth={1.6} aria-hidden="true" />
            {label}
          </button>
        ))}
      </div>
      <EditProfileDialog open={action === "edit"} user={user} {...dialog} />
      <PhoneDialog open={action === "phone"} {...dialog} />
      <PasswordDialog open={action === "password"} {...dialog} />
    </section>
  )
}

function Tile({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex min-h-[89px] flex-col items-center justify-center gap-3 rounded-[20px] bg-brand-sand px-3 text-center">
      <dt className="text-base leading-none font-light text-(--b-text-subtle)">{label}</dt>
      <dd className="text-xl leading-none font-normal wrap-anywhere text-brand-burgundy">{value}</dd>
    </div>
  )
}
