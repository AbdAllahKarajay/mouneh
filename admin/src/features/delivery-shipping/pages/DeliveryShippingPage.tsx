/**
 * @page DeliveryShippingPage
 * @feature delivery-shipping
 * @purpose «التوصيل والشحن» section with two tabs (concept §11.9):
 *          local delivery (zones + link to local orders) and international shipping
 *          (countries, companies + link to shipping orders).
 * @props tab: which tab the route opened (/admin/delivery-shipping/local | /international).
 * @data ManagedListSection per list → zones / countries / companies adapters (PROPOSED contracts).
 * @rules - Local tab: delivery.view / delivery.manage. International tab: shipping.view /
 *          shipping.manage (plan §10.7). The route needs either view key. Backend enforces all.
 *        - No separate delivery orders or delivery statuses: local orders are tracked in the
 *          unified orders table by order status (plan §10.3).
 *        - Delivery days / periods / holidays wait for their contract (Q12): shown as pending.
 * @uses Tabs, ManagedListSection, EmptyState, usePermission
 * @used-by part-b-routes.tsx
 * @spec concept.md §9, §11.9 · IMPLEMENTATION_PLAN §10
 */
import type { LucideIcon } from "lucide-react"
import {
  BuildingIcon,
  CalendarDaysIcon,
  GlobeIcon,
  MapPinIcon,
  PlaneIcon,
  ShoppingBagIcon,
  TruckIcon,
} from "lucide-react"
import { Link, Navigate, useNavigate } from "react-router-dom"

import { PERMISSIONS } from "@/app/config/permissions-config"
import { ROUTES } from "@/app/router/paths"
import { Button } from "@/components/ui/button"
import { Card, CardAction, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  companiesEntityApi,
  countriesEntityApi,
  zonesEntityApi,
} from "@/features/delivery-shipping/api/managed-entities"
import { ManagedListSection } from "@/features/delivery-shipping/components/ManagedListSection"
import { deliveryShippingLabels as L } from "@/features/delivery-shipping/labels"
import { usePermission } from "@/shared/hooks/usePermission"

export type DeliveryShippingTab = "local" | "international"

const tabRoutes: Record<DeliveryShippingTab, string> = {
  local: ROUTES.deliveryLocal,
  international: ROUTES.deliveryInternational,
}

function OrdersLinkCard({
  icon: Icon,
  title,
  description,
  action,
  to,
}: {
  icon: LucideIcon
  title: string
  description: string
  action: string
  to: string
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Icon className="size-4 text-primary" aria-hidden="true" />
          {title}
        </CardTitle>
        <CardDescription>{description}</CardDescription>
        <CardAction>
          <Button asChild variant="outline" size="sm">
            <Link to={to}>
              <ShoppingBagIcon />
              {action}
            </Link>
          </Button>
        </CardAction>
      </CardHeader>
    </Card>
  )
}

export function DeliveryShippingPage({ tab }: { tab: DeliveryShippingTab }) {
  const navigate = useNavigate()
  const { can } = usePermission()
  const canViewLocal = can(PERMISSIONS.deliveryView)
  const canViewInternational = can(PERMISSIONS.shippingView)
  const canManageLocal = can(PERMISSIONS.deliveryManage)
  const canManageInternational = can(PERMISSIONS.shippingManage)

  // The section route allows delivery.view OR shipping.view; open the tab the admin may see.
  if (tab === "local" && !canViewLocal && canViewInternational) {
    return <Navigate to={tabRoutes.international} replace />
  }
  if (tab === "international" && !canViewInternational && canViewLocal) {
    return <Navigate to={tabRoutes.local} replace />
  }

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 md:p-6">
      <Tabs
        dir="rtl"
        value={tab}
        onValueChange={(value) => navigate(tabRoutes[value as DeliveryShippingTab])}
        className="gap-4"
      >
        <TabsList>
          <TabsTrigger value="local" disabled={!canViewLocal}>
            <TruckIcon />
            {L.tabs.local}
          </TabsTrigger>
          <TabsTrigger value="international" disabled={!canViewInternational}>
            <PlaneIcon />
            {L.tabs.international}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="local" className="flex flex-col gap-4">
          <OrdersLinkCard
            icon={TruckIcon}
            title={L.ordersLink.localTitle}
            description={L.ordersLink.localDescription}
            action={L.ordersLink.localAction}
            to={`${ROUTES.orders}?type=regular`}
          />
          <ManagedListSection
            queryKey="delivery-zones"
            api={zonesEntityApi}
            labels={L.zones}
            icon={MapPinIcon}
            hasFee
            canManage={canManageLocal}
          />
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <CalendarDaysIcon className="size-4 text-primary" aria-hidden="true" />
                {L.schedulePending.title}
              </CardTitle>
              <CardDescription>{L.schedulePending.description}</CardDescription>
            </CardHeader>
          </Card>
        </TabsContent>

        <TabsContent value="international" className="flex flex-col gap-4">
          <OrdersLinkCard
            icon={PlaneIcon}
            title={L.ordersLink.shippingTitle}
            description={L.ordersLink.shippingDescription}
            action={L.ordersLink.shippingAction}
            to={`${ROUTES.orders}?type=shipping`}
          />
          <ManagedListSection
            queryKey="shipping-countries"
            api={countriesEntityApi}
            labels={L.countries}
            icon={GlobeIcon}
            hasFee
            canManage={canManageInternational}
          />
          <ManagedListSection
            queryKey="shipping-companies"
            api={companiesEntityApi}
            labels={L.companies}
            icon={BuildingIcon}
            hasFee={false}
            canManage={canManageInternational}
          />
        </TabsContent>
      </Tabs>
    </div>
  )
}
