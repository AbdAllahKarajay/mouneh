/**
 * @component CityZoneFields
 * @module shared/address
 * @purpose The city → zone selects of every local delivery form (contract 3.6.0, ADR-031): saved address, event.
 * @rules - Cities from GET /cities; the zone select lists only the zones of the picked city (GET /delivery-zones?city_id=)
 *          and stays disabled until a city is picked. Inactive zones are dropped.
 *        - The caller clears the zone when the city changes (register("city_id", { onChange })): a zone of another city
 *          is never kept (the API answers ZONE_CITY_MISMATCH).
 *        - A list that fails to load says so in its select; picking again retries.
 *        - Each select is mounted again once its list arrives (key), so react-hook-form puts back a saved or restored
 *          city / zone (an edited address): an uncontrolled select cannot show a value before its option exists.
 *        - `showFee`: each zone option ends with its delivery fee (event step).
 * @used-by shared/address/AddressForm, features/checkout EventInfoStep
 * @spec swagger /cities, /delivery-zones?city_id= · cascading-locations-handoff (2026-12-06)
 */
import type { UseFormRegisterReturn } from "react-hook-form"
import { formatMoney } from "@/shared/lib/format"
import { Field, SelectField } from "@/shared/ui/form"
import { useCities, useCityZones } from "./hooks"
import { ADDRESS_LABELS as L } from "./lib"

type CityZoneFieldsProps = {
  cityId: string
  city: UseFormRegisterReturn
  zone: UseFormRegisterReturn
  cityError?: string
  zoneError?: string
  cityLabel?: string
  zoneLabel?: string
  showFee?: boolean
}

export function CityZoneFields({ cityId, city, zone, cityError, zoneError, cityLabel = L.city, zoneLabel = L.zone, showFee = false }: CityZoneFieldsProps) {
  const cities = useCities()
  const zones = useCityZones(cityId)
  const zonePlaceholder = !cityId ? L.cityFirst : zones.isPending ? L.loading : zones.isError ? L.loadFailed : L.select
  return (
    <>
      <Field label={cityLabel} error={cityError}>
        {(ids) => (
          <SelectField key={cities.isSuccess ? "ready" : "wait"} {...ids} {...city} onFocus={() => cities.isError && void cities.refetch()}>
            <option value="">{cities.isPending ? L.loading : cities.isError ? L.loadFailed : L.select}</option>
            {cities.data?.map((c) => (
              <option key={c.id} value={String(c.id)}>
                {c.name}
              </option>
            ))}
          </SelectField>
        )}
      </Field>
      <Field label={zoneLabel} error={zoneError}>
        {(ids) => (
          <SelectField key={`${cityId}-${zones.isSuccess}`} {...ids} {...zone} disabled={!cityId} onFocus={() => zones.isError && void zones.refetch()}>
            <option value="">{zonePlaceholder}</option>
            {zones.data?.map((z) => (
              <option key={z.id} value={String(z.id)}>
                {showFee ? `${z.name} · ${formatMoney(z.fee)}` : z.name}
              </option>
            ))}
          </SelectField>
        )}
      </Field>
    </>
  )
}
