/**
 * @component MergeCartDialog
 * @module shared/cart
 * @purpose After login, when the guest cart and the account cart cannot be merged: the customer picks one (س14).
 * @rules Nothing is dropped before the choice; dismissing (Esc / outside) keeps both and asks again on the next visit.
 *        Not designed in Figma: uses the checkout popup style.
 * @uses Popup, useCart().resolveMergeConflict
 * @used-by CartPage, CheckoutPage
 */
import { useState } from "react"
import { Popup, PopupAction } from "@/shared/ui/Popup"
import { useCart } from "./useCart"

const L = {
  title: "عندك سلتين مختلفتين",
  description:
    "في سلة محفوظة بحسابك وسلة جهّزتها قبل تسجيل الدخول، وما فينا ندمجهن بطلب واحد. أي سلة بدك تكمّل فيها؟",
  keepAccount: "سلة حسابي",
  useGuest: "السلة الجديدة",
}

export function MergeCartDialog() {
  const { mergeConflict, resolveMergeConflict } = useCart()
  const [dismissed, setDismissed] = useState(false)
  return (
    <Popup
      open={mergeConflict && !dismissed}
      title={L.title}
      description={L.description}
      onClose={() => setDismissed(true)}
      actions={
        <>
          <PopupAction variant="outline" onClick={() => resolveMergeConflict("keep_account")}>
            {L.keepAccount}
          </PopupAction>
          <PopupAction onClick={() => resolveMergeConflict("use_guest")}>{L.useGuest}</PopupAction>
        </>
      }
    />
  )
}
