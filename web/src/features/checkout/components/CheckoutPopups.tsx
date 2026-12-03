/**
 * @component CheckoutPopups
 * @feature checkout
 * @purpose The three designed checkout popups: prices changed, zone not served, date not available.
 * @rules Prices: «أوافق وأتابع» applies the new prices, «رجوع للسلة» leaves. The date popup button text in Figma repeats
 *        «اختيار عنوان آخر» by mistake; «اختيار موعد آخر» is used.
 * @used-by CheckoutFlow
 * @spec Figma «إتمام طلب مناسبة» popups · concept §5 (تغيّر الأسعار)
 */
import { useNavigate } from "react-router-dom"
import { formatDay, formatMoney } from "@/shared/lib/format"
import { Popup, PopupAction } from "@/shared/ui/Popup"
import type { Checkout } from "../hooks/useCheckout"
import { CHECKOUT_LABELS, leadDays } from "../labels"

const L = CHECKOUT_LABELS.popups

type CheckoutPopupsProps = { checkout: Checkout; minDate: string | undefined; leadTime: number }

export function CheckoutPopups({ checkout, minDate, leadTime }: CheckoutPopupsProps) {
  const navigate = useNavigate()
  const { popup } = checkout
  if (!popup) return null

  if (popup.kind === "price") {
    const lines = popup.changes.map((c) => L.priceItem(c.name, formatMoney(c.now), formatMoney(c.before)))
    return (
      <Popup
        open
        title={L.priceTitle}
        description={[...lines, L.priceTotal(formatMoney(popup.preview.total_amount))].join(" ")}
        onClose={checkout.closePopup}
        actions={
          <>
            <PopupAction variant="outline" onClick={() => navigate("/cart")}>
              {L.backToCart}
            </PopupAction>
            <PopupAction onClick={checkout.acceptPrices}>{L.accept}</PopupAction>
          </>
        }
      />
    )
  }

  const zone = popup.kind === "zone"
  const dateText = popup.kind === "date" && popup.beforeLead && minDate ? L.dateLead(leadDays(leadTime), formatDay(minDate)) : L.dateText
  return (
    <Popup
      open
      title={zone ? L.zoneTitle : L.dateTitle}
      description={zone ? L.zoneText : dateText}
      onClose={checkout.closePopup}
      actions={<PopupAction onClick={checkout.fixPopup}>{zone ? L.zoneAction : L.dateAction}</PopupAction>}
    />
  )
}
