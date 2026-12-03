/**
 * @component LogoutDialog
 * @feature account
 * @purpose Asks before signing out; confirming ends the session and goes home.
 * @rules «تراجع» is the filled button as in Figma. The dialog cannot be closed while signing out.
 * @data useAuth().logout
 * @used-by AccountLayout
 * @spec Figma «Dialog» تسجيل الخروج
 */
import { useState } from "react"
import { LogOut } from "lucide-react"
import { useNavigate } from "react-router-dom"
import { useAuth } from "@/shared/auth"
import { DialogButton, IconDialog } from "@/shared/ui/IconDialog"
import { ACCOUNT_LABELS } from "../labels"

const L = ACCOUNT_LABELS.logoutDialog

type LogoutDialogProps = { open: boolean; onClose: () => void }

export function LogoutDialog({ open, onClose }: LogoutDialogProps) {
  const { logout } = useAuth()
  const navigate = useNavigate()
  const [leaving, setLeaving] = useState(false)

  function confirm() {
    setLeaving(true)
    void logout().then(() => navigate("/", { replace: true }))
  }

  return (
    <IconDialog
      open={open}
      onClose={() => !leaving && onClose()}
      icon={LogOut}
      title={L.title}
      description={<p>{L.question}</p>}
      confirm
    >
      <div className="flex gap-3">
        <DialogButton variant="outline" large loading={leaving} onClick={confirm}>
          {L.confirm}
        </DialogButton>
        <DialogButton large disabled={leaving} onClick={onClose}>
          {L.back}
        </DialogButton>
      </div>
    </IconDialog>
  )
}
