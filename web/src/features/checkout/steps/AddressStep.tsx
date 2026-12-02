/**
 * @component AddressStep
 * @feature checkout
 * @purpose Regular order, step 1: pick a saved address (zone fee shown) or add a new one.
 * @rules The fee comes from the address zone. An address whose zone is no longer served opens the zone popup on preview.
 *        Picks the default (or first) address until the customer chooses. «اسم العنوان» of Figma has no API field (ك1).
 * @data GET /me/addresses, GET /delivery-zones
 * @used-by CheckoutFlow
 * @spec concept §5-أ · Figma «إتمام الطلب (عادي)»، «إضافة عنوان»
 */
import { useState } from "react"
import { CirclePlus } from "lucide-react"
import { formatMoney } from "@/shared/lib/format"
import type { Address, DeliveryZone } from "@/shared/types/api"
import { ChoiceCard, ContinueButton, Notice, StepData } from "../components/StepCard"
import { useAddresses, useZones } from "../hooks/queries"
import { CHECKOUT_LABELS } from "../labels"
import { zoneOf } from "../lib/checkout-request"
import { AddressForm } from "./AddressForm"

const L = CHECKOUT_LABELS.address

type AddressStepProps = {
  selected: Address | null
  onSelect: (address: Address) => void
  onSubmit: (address: Address) => void
}

export function AddressStep(props: AddressStepProps) {
  const addresses = useAddresses()
  const zones = useZones()
  return (
    <StepData queries={[addresses, zones]}>
      {() => <AddressPicker {...props} addresses={addresses.data ?? []} zones={zones.data ?? []} />}
    </StepData>
  )
}

type PickerProps = AddressStepProps & { addresses: Address[]; zones: DeliveryZone[] }

function AddressPicker({ selected, onSelect, onSubmit, addresses, zones }: PickerProps) {
  const [adding, setAdding] = useState(false)
  const current = selected ?? addresses.find((a) => a.is_default) ?? addresses.at(0)
  const zone = current && zoneOf(current, zones)

  if (adding) {
    return (
      <AddressForm
        zones={zones}
        onCancel={() => setAdding(false)}
        onSaved={(address) => {
          setAdding(false)
          onSubmit(address)
        }}
      />
    )
  }

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        if (current) onSubmit(current)
      }}
    >
      <div role="radiogroup" aria-label={CHECKOUT_LABELS.title} className="flex flex-col gap-4">
        {addresses.length === 0 && <p className="text-base font-light text-(--b-text-soft)">{L.none}</p>}
        {addresses.map((address) => {
          const addressZone = zoneOf(address, zones)
          return (
            <ChoiceCard
              key={address.id}
              name="address"
              checked={current?.id === address.id}
              onChange={() => onSelect(address)}
              className="min-h-[84px] py-3"
            >
              <span className="min-w-0 flex-1">
                <span className="block text-lg leading-tight font-normal">{addressZone?.name ?? address.city}</span>
                <span className="mt-2 block text-base leading-tight font-light text-(--b-text-soft)">
                  {[address.city, address.street, address.access_details].filter(Boolean).join(" · ")}
                </span>
              </span>
              {addressZone && (
                <span className="shrink-0 text-lg leading-none font-normal whitespace-nowrap text-brand-burgundy">
                  {formatMoney(addressZone.fee)}
                </span>
              )}
            </ChoiceCard>
          )
        })}
        <button
          type="button"
          onClick={() => setAdding(true)}
          className="flex min-h-[43px] items-center justify-center gap-2.5 rounded-[12px] border border-dashed border-(--b-text-subtle)/60 text-lg leading-none font-light text-brand-burgundy outline-none hover:bg-brand-cream focus-visible:ring-2 focus-visible:ring-brand-orange"
        >
          {L.add}
          <CirclePlus className="order-first size-5" aria-hidden="true" />
        </button>
        {zone && (
          <Notice tone="olive">
            <ZoneSentence parts={L.inZone(zone.name, formatMoney(zone.fee))} />
          </Notice>
        )}
      </div>
      {current && <ContinueButton />}
    </form>
  )
}

/** [text, bold text, text] */
export function ZoneSentence({ parts }: { parts: readonly [string, string, string] }) {
  return (
    <>
      {parts[0]}
      <strong className="font-bold">{parts[1]}</strong>
      {parts[2]}
    </>
  )
}
