import assert from "node:assert/strict"
import { test } from "node:test"
import { InfiniteQueryObserver, QueryClient } from "@tanstack/react-query"
import { productListOptions, productOptions, productPageOptions } from "@/features/products/queries"
import { allowsProductPrefetch } from "@/features/products/useProductPrefetch"
import { QUERY_POLICY, queryKeys, ApiError, retryTransient } from "@/shared/api"
import { collectPages } from "@/shared/api/pagination"
import { createRefreshBatch } from "@/shared/lib/refresh-batch"
import { normalizeSearch } from "@/shared/lib/useDebouncedSearch"
import { AxiosError, CanceledError, isAxiosError } from "axios"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { http as mockHttp, HttpResponse } from "msw"
import { setupServer } from "msw/node"
import { apiErrorMessage, type Schemas } from "@/api/contract"
import * as account from "@/features/account/api"
import { authApi as auth } from "@/shared/auth/auth-api"
import { useAuthStore } from "@/shared/auth/auth-store"
import { signOut } from "@/shared/auth/useAuth"
import { toApiError } from "@/shared/api"
import { getCart, useCartStore } from "@/shared/cart/cart-store"
import * as checkout from "@/features/checkout/api"
import { getGrandma, getVoiceMessage } from "@/features/grandma-detail/api"
import { listGrandmas } from "@/features/grandmas/api"
import * as ordersApi from "@/features/orders/api"
import { createPayment, getPayment, openHostedPayment } from "@/features/payments/api"
import { getProduct, listProducts } from "@/features/products/api"
import { listCategories, listSeasons } from "@/features/products/catalog-api"
import { createOrderItemReviews } from "@/features/reviews/api"
import { todayInDamascus } from "@/features/subscriptions/data"
import * as subscriptionsApi from "@/features/subscriptions/api"
import { handlers } from "@/mocks/handlers"
import { orders, payments } from "@/mocks/support"
import { ProductGallery } from "@/components/shared/product-detail/ProductGallery"

import { availableSchedule, checkoutCartSignature, checkoutFormName, checkoutScopeMatches, readCheckoutDraft, restoredCheckoutStep, restoredForms, saveCheckoutDraft } from "@/features/checkout/lib/checkout-draft"
import { requiresPriceConsent } from "@/features/checkout/lib/checkout-pricing"
import { EMPTY_DRAFT } from "@/features/checkout/lib/checkout-request"
import { toCartItem } from "@/shared/cart/cart-rules"
import { draftKey, draftScalars } from "@/shared/lib/form-draft"
import { addDays, today } from "@/shared/lib/format"

const origin = "http://moneh.test"
Object.defineProperty(globalThis, "location", { configurable: true, value: new URL(origin) })

const server = setupServer(...handlers)
type Traffic = { method: string; url: URL; token: string | null; body: Promise<unknown> }
const traffic: Traffic[] = []
server.events.on("request:start", ({ request }) => {
  traffic.push({
    method: request.method,
    url: new URL(request.url),
    token: request.headers.get("authorization"),
    body: request.clone().text().then((text) => text ? JSON.parse(text) : undefined),
  })
})

const demo = { phone: "+963900000000", password: "MonehDemo123" }
const otp = "123456"
const statusIs = (status: number) => (error: unknown) => toApiError(error).status === status
const day = todayInDamascus()

function setSession(auth?: Schemas["AuthResponse"]) {
  const store = useAuthStore.getState()
  if (auth) store.startSession(auth)
  else store.endSession()
}

function getSession(): Schemas["AuthResponse"] | undefined {
  const { user, accessToken, refreshToken } = useAuthStore.getState()
  if (user && accessToken && refreshToken) return { user, access_token: accessToken, refresh_token: refreshToken, token_type: "Bearer" }
}

function createGate() {
  let open: () => void = () => undefined
  const promise = new Promise<void>((resolve) => { open = resolve })
  return { promise, open }
}

await test("client methods, authorization, payloads and response shapes through the MSW HTTP boundary", async (t) => {
  server.listen({ onUnhandledFrame: "error" })
  t.after(() => { server.close(); setSession() })

  await t.test("public catalog: direct resources, arrays, pagination, filters and IDs", async () => {
    setSession(await auth.login(demo))
    const start = traffic.length
    const [categories, seasons, grandmas, settings, methods, zones, countries] = await Promise.all([
      listCategories(), listSeasons(), listGrandmas({ q: "أحمد", is_grandma_of_month: true, limit: 1 }),
      checkout.getPublicSettings(), checkout.listPaymentMethods(), checkout.listDeliveryZones(), checkout.listShippingCountries(),
    ])
    assert.equal(typeof categories[0].id, "string")
    assert.equal(typeof seasons[0].id, "string")
    assert.equal(grandmas.data[0].id, "1")
    assert.equal(grandmas.meta.limit, 1)
    assert.equal(grandmas.meta.total, 1)
    assert.equal(settings.currency, "SYP")
    assert.ok(methods.some(({ type }) => type === "electronic"))
    assert.ok(zones[0].is_active && countries[0].is_active)

    const grandma = await getGrandma("1")
    assert.equal(grandma.recipes.length, 3)
    const voice = await getVoiceMessage(grandma.audio[0].uuid)
    assert.equal(voice.grandma.id, "1")
    assert.equal((await fetch(voice.audio_url)).headers.get("content-type"), "audio/wav")
    assert.equal(renderToStaticMarkup(createElement(ProductGallery, { images: [] })), "")

    const catalog = await listProducts({ channel: "shipping", is_box: true, sort: "price_asc", limit: 1 })
    assert.equal(catalog.data[0].id, "2")
    const box = await getProduct("2")
    assert.equal(box.box?.items[0].product_id, "3")
    assert.equal((await getProduct("3")).grandma.id, "2")
    assert.ok((await listProducts({ channel: "event" })).data.length > 1)
    await assert.rejects(getProduct("9999"), statusIs(404))

    await checkout.getDeliveryAvailability({ product_ids: ["3", "4"] })
    const requests = traffic.slice(start)
    assert.ok(requests.every(({ token, url }) => token === null && url.origin === origin))
    const catalogQuery = requests.find(({ url }) => url.pathname === "/api/v1/products" && url.searchParams.has("is_box"))?.url.searchParams
    assert.deepEqual(Object.fromEntries(catalogQuery ?? []), { channel: "shipping", is_box: "true", sort: "price_asc", limit: "1" })
    const availability = requests.find(({ url }) => url.pathname === "/api/v1/delivery/availability")?.url
    assert.deepEqual(availability?.searchParams.getAll("product_ids"), ["3", "4"])
  })

  await t.test("public product reads reuse fresh data and refresh stale and invalidated entries", async () => {
    const client = new QueryClient()
    const start = traffic.length
    try {
      await Promise.all([client.fetchQuery(productOptions("3")), client.fetchQuery(productOptions("3"))])
      const product = await client.fetchQuery(productOptions("3"))
      assert.equal(traffic.slice(start).filter(({ url }) => url.pathname === "/api/v1/products/3").length, 1)
      client.setQueryData(queryKeys.product("3"), product, { updatedAt: Date.now() - QUERY_POLICY.product.staleTime - 100 })
      await client.fetchQuery(productOptions("3"))
      assert.equal(traffic.slice(start).filter(({ url }) => url.pathname === "/api/v1/products/3").length, 2)

      const params = { grandma_id: product.grandma.id, channel: "regular" as const, limit: 5 }
      await client.fetchQuery(productPageOptions(params))
      await client.fetchQuery(productPageOptions({ page: 1, ...params }))
      assert.equal(traffic.slice(start).filter(({ url }) => url.pathname === "/api/v1/products").length, 1)
      await client.invalidateQueries({ queryKey: queryKeys.products })
      await client.fetchQuery(productPageOptions(params))
      await client.fetchQuery(productOptions("3"))
      assert.equal(traffic.slice(start).filter(({ url }) => url.pathname === "/api/v1/products").length, 2)
      assert.equal(traffic.slice(start).filter(({ url }) => url.pathname === "/api/v1/products/3").length, 3)
    } finally {
      client.clear()
    }
  })

  await t.test("search normalization and retry rules preserve queries without retrying client errors", () => {
    assert.equal(normalizeSearch("  ورق عنب  "), "ورق عنب")
    assert.equal(normalizeSearch("  "), "")
    assert.equal(Array.from(normalizeSearch("🍇".repeat(110))).length, 100)
    for (const status of [400, 401, 403, 404, 409, 422, 429]) {
      assert.equal(retryTransient(0, new ApiError({ status, code: "TEST", message: "" })), false)
    }
    assert.equal(retryTransient(0, new AxiosError("offline", "ERR_NETWORK")), true)
    assert.equal(retryTransient(1, new ApiError({ status: 503, code: "TEST", message: "" })), true)
    assert.equal(retryTransient(2, new AxiosError("offline", "ERR_NETWORK")), false)
    assert.equal(retryTransient(0, new CanceledError()), false)
    assert.equal(retryTransient(0, new Error("Session changed")), false)
  })

  await t.test("inactive queries expire and product prefetch skips constrained networks", async () => {
    const client = new QueryClient()
    const options = { ...productOptions("3"), gcTime: 20 }
    try {
      await client.prefetchQuery(options)
      assert.ok(client.getQueryData(options.queryKey))
      await new Promise((resolve) => setTimeout(resolve, 70))
      assert.equal(client.getQueryData(options.queryKey), undefined)
    } finally {
      client.clear()
    }

    assert.equal(allowsProductPrefetch(true, undefined), true)
    assert.equal(allowsProductPrefetch(true, { effectiveType: "4g", rtt: 80, downlink: 8 }), true)
    assert.equal(allowsProductPrefetch(true, { saveData: true }), false)
    assert.equal(allowsProductPrefetch(true, { effectiveType: "2g" }), false)
    assert.equal(allowsProductPrefetch(true, { effectiveType: "4g", downlink: 0.8 }), false)
    assert.equal(allowsProductPrefetch(true, { effectiveType: "4g", rtt: 500 }), false)
    assert.equal(allowsProductPrefetch(false, undefined), false)
  })

  await t.test("catalog pages request only the next page and retain filters, sort and channel", async () => {
    const client = new QueryClient()
    const start = traffic.length
    try {
      const params = { channel: "event", sort: "price_desc", limit: 1 } satisfies Parameters<typeof productListOptions>[0]
      const options = productListOptions(params)
      await client.fetchInfiniteQuery(options)
      const observer = new InfiniteQueryObserver(client, options)
      const initial = observer.getCurrentResult()
      assert.deepEqual(initial.data?.pageParams, [1])
      assert.equal(initial.hasNextPage, true)
      const next = await observer.fetchNextPage()
      assert.deepEqual(next.data?.pageParams, [1, 2])
      const [first, second] = next.data?.pages ?? []
      assert.ok(Number(first.data[0].price) >= Number(second.data[0].price))
      assert.notEqual(first.data[0].id, second.data[0].id)
      assert.deepEqual(traffic.slice(start).map(({ url }) => Object.fromEntries(url.searchParams)), [
        { ...params, limit: "1", page: "1" },
        { ...params, limit: "1", page: "2" },
      ])
    } finally {
      client.clear()
    }
  })

  await t.test("complete reference lists fetch independent pages in parallel and keep their order", async () => {
    const gate = createGate()
    const started: number[] = []
    const result = await collectPages(async (page) => {
      started.push(page)
      if (page === 2) await gate.promise
      if (page === 3) gate.open()
      return { data: [page], meta: { page, total_pages: 4 } }
    })
    assert.deepEqual(started, [1, 2, 3, 4])
    assert.deepEqual(result, [1, 2, 3, 4])
  })

  await t.test("socket and mutation bursts coalesce without dropping changes during a read", async () => {
    const entered = createGate()
    const finish = createGate()
    const calls: string[] = []
    const batch = createRefreshBatch<"unread" | "all">(async (scope) => {
      calls.push(scope)
      if (calls.length === 1) {
        entered.open()
        await finish.promise
      }
    }, (previous, next) => previous === "all" ? previous : next, 10)
    const first = batch.enqueue("unread")
    const second = batch.enqueue("all")
    await entered.promise
    assert.deepEqual(calls, ["all"])
    const trailing = batch.enqueue("unread")
    finish.open()
    await Promise.all([first, second, trailing])
    assert.deepEqual(calls, ["all", "unread"])
    const cancelled = batch.enqueue("all")
    batch.cancel()
    await cancelled
    assert.deepEqual(calls, ["all", "unread"])
  })

  await t.test("authentication: login, OTP, rotation once for concurrent 401s, password reset and logout", async () => {
    const current = getSession()
    assert.ok(current)
    const start = traffic.length
    setSession({ ...current, access_token: "expired-access-fixture" })
    const [profile, addresses] = await Promise.all([account.getMyProfile(), account.listMyAddresses()])
    assert.equal(profile.id, "1")
    assert.equal(addresses[0].id, "1")
    const refreshed = getSession()
    assert.ok(refreshed)
    assert.notEqual(refreshed.refresh_token, current.refresh_token)
    const refreshCalls = traffic.slice(start).filter(({ url }) => url.pathname === "/api/v1/auth/refresh")
    assert.equal(refreshCalls.length, 1)
    assert.equal(refreshCalls[0].token, null)
    assert.deepEqual(await refreshCalls[0].body, { refresh_token: current.refresh_token })
    await signOut()
    assert.equal(getSession(), undefined)
    await assert.rejects(account.getMyProfile(), statusIs(401))

    const phone = "+963900000011"
    const password = "RegisterPass123"
    const registration = await auth.register({ first_name: "نور", last_name: "سالم", phone, password, confirm_password: password, accept_terms: true })
    assert.equal(registration.phone, phone)
    await assert.rejects(auth.verifyRegistrationOtp({ phone, code: "111111" }), statusIs(400))
    await assert.rejects(auth.verifyRegistrationOtp({ phone, code: "123" }), statusIs(422))
    const result = await auth.verifyRegistrationOtp({ phone, code: otp })
    assert.match(result.user.id, /^\d+$/)
    assert.equal((await auth.forgotPassword({ phone })).phone, phone)
    const { reset_token } = await auth.verifyPasswordOtp({ phone, code: otp })
    const changedPassword = "ChangedPass123"
    await auth.resetPassword({ reset_token, password: changedPassword, confirm_password: changedPassword })
    await assert.rejects(auth.login({ phone, password }), statusIs(401))
    setSession(await auth.login({ phone, password: changedPassword }))
    await account.changeMyPassword({ current_password: changedPassword, password, confirm_password: password })
    await signOut()
    setSession(await auth.login(demo))
  })

  await t.test("logout refreshes expired authorization with the rotated refresh token", async () => {
    const session = getSession()
    assert.ok(session)
    setSession({ ...session, access_token: "expired-logout-fixture" })
    const start = traffic.length
    await signOut()
    const requests = traffic.slice(start)
    assert.equal(requests.filter(({ url }) => url.pathname.endsWith("/auth/refresh")).length, 1)
    const bodies = await Promise.all(requests.filter(({ url }) => url.pathname.endsWith("/auth/logout")).map(({ body }) => body))
    assert.equal(bodies.length, 2)
    assert.notDeepEqual(bodies[0], bodies[1])
    setSession(await auth.login(demo))
  })

  await t.test("account profile, phone and address CRUD", async () => {
    const phone = "+963900000012"
    assert.equal((await account.updateMyProfile({ first_name: "أحمد", last_name: "صالح" })).last_name, "صالح")
    assert.equal((await account.requestPhoneChange({ phone })).phone, phone)
    assert.equal((await account.verifyPhoneChange({ phone, code: otp })).phone, phone)
    await account.requestPhoneChange({ phone: demo.phone })
    await account.verifyPhoneChange({ phone: demo.phone, code: otp })
    const input = { city_id: "1", street: "الشارع الأول", phone, delivery_zone_id: "1", is_default: false }
    const address = await account.createMyAddress(input)
    assert.equal((await account.getMyAddress(address.id)).street, input.street)
    await account.updateMyAddress(address.id, { ...input, street: "الشارع الثاني" })
    assert.equal((await account.getMyAddress(address.id)).street, "الشارع الثاني")
    await account.deleteMyAddress(address.id)
    await assert.rejects(account.getMyAddress(address.id), statusIs(404))
  })


  await t.test("checkout draft is scoped to the current account, session and cart", () => {
    const cart = checkoutCartSignature("regular", [])
    const otherCart = checkoutCartSignature("shipping", [])
    const scope = { owner: "1", sessionKey: "test-session", cart }
    assert.equal(checkoutScopeMatches(scope, "1", "test-session", cart), true)
    assert.equal(checkoutScopeMatches(scope, "2", "test-session", cart), false)
    assert.equal(checkoutScopeMatches(scope, "1", "different-session", cart), false)
    assert.equal(checkoutScopeMatches(scope, "1", "test-session", otherCart), false)
    assert.notEqual(draftKey("1", checkoutFormName(cart, "gift")), draftKey("2", checkoutFormName(cart, "gift")))
    assert.notEqual(checkoutFormName(cart, "gift"), checkoutFormName(otherCart, "gift"))

    const saved = saveCheckoutDraft(cart, 5, { ...EMPTY_DRAFT, customerNotes: "Private note" }, 100)
    assert.equal(readCheckoutDraft({ ...saved, step: 0 }, cart), null)
    assert.equal(readCheckoutDraft({ ...saved, step: 6 }, cart), null)
    assert.equal(readCheckoutDraft(saved, otherCart), null)
    assert.equal(Object.hasOwn(saved, "customerNotes"), false)
    assert.equal(restoredCheckoutStep("regular", saved, { first: false, second: true, gift: false, payment: true }), 1)
    assert.equal(restoredCheckoutStep("regular", saved, { first: true, second: false, gift: false, payment: true }), 2)
    assert.equal(restoredCheckoutStep("regular", { ...saved, giftSelected: true }, { first: true, second: true, gift: false, payment: true }), 3)
    assert.equal(restoredCheckoutStep("regular", saved, { first: true, second: true, gift: false, payment: false }), 4)
    assert.equal(restoredCheckoutStep("regular", saved, { first: true, second: true, gift: false, payment: true }), 5)
    assert.equal(restoredCheckoutStep("shipping", saved, { first: true, second: true, gift: false, payment: true }), 5)
    assert.equal(restoredCheckoutStep("event", saved, { first: true, second: true, gift: false, payment: true }), 5)
    assert.equal(restoredCheckoutStep("shipping", saved, { first: false, second: true, gift: false, payment: true }), 1)
    assert.equal(restoredCheckoutStep("event", saved, { first: true, second: false, gift: false, payment: true }), 2)
    const eventInfo = { event_type: "wedding", guests_count: "40", contact_phone: "0991234567", city_id: "1", delivery_zone_id: "1", event_address: "x", address_place: "دمشق", special_notes: "" }
    const eventSaved = saveCheckoutDraft(cart, 5, { ...EMPTY_DRAFT, eventInfo: eventInfo as never, eventDate: { event_date: "2000-01-01", event_time: "18:00" } }, 100)
    const eventForms = restoredForms("event", eventSaved, undefined, null)
    assert.equal(eventForms.eventInfo?.delivery_zone_id, "1")
    assert.equal(eventForms.eventDate, null)
    assert.deepEqual(draftScalars({
      guests_count: "12", is_default: true, password: "example password",
      contact_phone: "example phone", access_details: "example notes", payment: { token: "example" },
    }, ["guests_count", "is_default"]), { guests_count: "12", is_default: true })
    assert.deepEqual(draftScalars({ guests_count: "not a count" }, ["guests_count"]), {})
  })

  await t.test("restored delivery selection must still be offered by the server", () => {
    const date = addDays(today(), 2)
    const period = { id: "1", start_time: "09:00", end_time: "12:00" }
    const updated = { ...period, end_time: "13:00" }
    const saved = { date, period }
    const availability = { min_date: date, dates: [{ date, periods: [updated] }] }
    assert.deepEqual(availableSchedule(saved, availability), { date, period: updated })
    assert.equal(availableSchedule(saved, { ...availability, dates: [{ date, periods: [] }] }), null)
    assert.equal(availableSchedule(saved, { ...availability, min_date: addDays(date, 1) }), null)
    assert.equal(availableSchedule({ ...saved, date: addDays(today(), -1) }, availability), null)
  })

  await t.test("order preview and create: regular, shipping, event, updated prices, payment, timeline and review eligibility", async () => {
    const regular: Schemas["CheckoutRequest"] = { order_type: "regular", items: [{ product_id: "3", quantity: 1.5 }], address_id: "1", is_gift: false }
    const preview = await checkout.previewOrder(regular)
    const previewRequest = traffic.findLast(({ url }) => url.pathname === "/api/v1/orders/preview")
    assert.equal(previewRequest?.method, "POST")
    assert.ok(previewRequest?.token?.startsWith("Bearer "))
    assert.deepEqual(await previewRequest?.body, regular)
    assert.equal(preview.total_amount, preview.subtotal + preview.fee_amount)
    const line = toCartItem(await getProduct("3"), 1.5)
    assert.equal(requiresPriceConsent([line], preview, preview.total_amount).required, false)
    const feeChanged = { ...preview, fee_amount: preview.fee_amount + 100, total_amount: preview.total_amount + 100 }
    assert.equal(requiresPriceConsent([line], feeChanged, preview.total_amount).required, true)
    assert.equal(requiresPriceConsent([line], feeChanged, feeChanged.total_amount).required, false)
    assert.equal(requiresPriceConsent([{ ...line, unitPrice: line.unitPrice + 100 }], preview, preview.total_amount).required, true)
    assert.equal(requiresPriceConsent([line], preview, preview.total_amount, true).required, true)
    await assert.rejects(checkout.previewOrder({ ...regular, items: [{ product_id: "3", quantity: 100 }] }), (error) => {
      assert.ok(isAxiosError<Schemas["ErrorResponse"]>(error) && error.response?.status === 422)
      assert.equal(error.response.data.error.details?.[0].code, "OUT_OF_STOCK")
      assert.ok(apiErrorMessage(error).length)
      return true
    })
    await assert.rejects(ordersApi.createOrder({ ...regular, payment_method_id: "1", expected_total_amount: 1 }), (error) => {
      assert.ok(isAxiosError<Schemas["PriceChangedErrorResponse"]>(error) && error.response?.status === 409)
      assert.equal(error.response.data.error.code, "PRICE_CHANGED")
      assert.equal(error.response.data.preview.total_amount, preview.total_amount)
      return true
    })
    const order = await ordersApi.createOrder({ ...regular, payment_method_id: "1", expected_total_amount: preview.total_amount })
    assert.equal(order.status, "pending")
    assert.equal(order.payment_status, "unpaid")
    assert.equal(order.timeline[0].status, "pending")
    assert.equal(order.payment_transactions.length, 0)
    assert.equal(order.cancel_deadline, null)
    assert.equal((await ordersApi.listMyOrders({ page: 1, status_group: "in_progress" })).data[0].id, order.id)
    await assert.rejects(createOrderItemReviews(order.id, { reviews: [{ order_item_id: order.items[0].id, rating: 5 }] }), statusIs(409))

    const { transaction } = await createPayment({ payment_method_id: "1", order_id: order.id })
    const request = traffic.findLast(({ url }) => url.pathname === "/api/v1/payments")
    assert.deepEqual(await request?.body, { payment_method_id: "1", order_id: order.id })
    assert.equal(await getPayment(transaction.id).then(({ status }) => status), "pending")
    const paymentFixture = payments.get(transaction.id)
    assert.ok(paymentFixture)
    paymentFixture.payment.created_at = new Date(Date.now() - 9_000).toISOString()
    assert.equal((await getPayment(transaction.id)).status, "succeeded")
    assert.equal((await ordersApi.getMyOrder(order.id)).status, "confirmed")
    await assert.rejects(ordersApi.cancelMyOrder(order.id), statusIs(409))

    const fixture = orders.get(order.id)
    assert.ok(fixture)
    fixture.order.status = "delivered"
    Object.assign(fixture.order, { review_deadline: new Date(Date.now() + 60_000).toISOString() })
    Object.assign(fixture.order.items[0], { can_review: true })
    const [review] = await createOrderItemReviews(order.id, { reviews: [{ order_item_id: order.items[0].id, rating: 5, comment: "جيد" }] })
    assert.equal((await ordersApi.getMyOrder(order.id)).items[0].review?.id, review.id)

    const shipping: Schemas["CheckoutRequest"] = { order_type: "shipping", items: regular.items, is_gift: true,
      shipping: { shipping_country_id: "1", shipping_city_id: "1", recipient_name: "نور", recipient_phone: "+96112345678", recipient_address: "شارع المدينة", preferred_send_date: day },
      gift: { wrapping_type: "تجريبي", hide_sender: true },
    }
    const shipQuote = await checkout.previewOrder(shipping)
    const shipped = await ordersApi.createOrder({ ...shipping, payment_method_id: "1", expected_total_amount: shipQuote.total_amount })
    assert.equal(shipped.shipping?.shipping_country.id, "1")
    assert.equal((await ordersApi.cancelMyOrder(shipped.id, { reason: "تغيير الموعد" })).status, "cancelled")

    const event: Schemas["CheckoutRequest"] = { order_type: "event", items: regular.items, is_gift: false,
      event: { event_type: "gathering", event_date: day, event_time: "19:00", guests_count: 10, delivery_zone_id: "1", event_address: "شارع المدينة", contact_phone: demo.phone },
    }
    const eventQuote = await checkout.previewOrder(event)
    const occasion = await ordersApi.createOrder({ ...event, payment_method_id: "1", expected_total_amount: eventQuote.total_amount })
    assert.equal(occasion.event?.guests_count, 10)
  })

  await t.test("subscriptions: plan, create, resume, payment states, deliveries, cancellation and notifications", async () => {
    const plans = await subscriptionsApi.listSubscriptionPlans({ plan_type: "weekly" })
    const plan = await subscriptionsApi.getSubscriptionPlan(plans.data[0].id)
    const subscription = await subscriptionsApi.createSubscription({ plan_id: plan.id, address_id: "1", start_date: day, payment_method_id: "1" })
    assert.equal(subscription.status, "pending_payment")
    assert.equal((await subscriptionsApi.listMySubscriptions()).data[0].id, subscription.id)
    assert.equal((await subscriptionsApi.getMySubscription(subscription.id)).address.id, "1")

    const { transaction } = await createPayment({ payment_method_id: "1", subscription_id: subscription.id })
    const request = traffic.findLast(({ url }) => url.pathname === "/api/v1/payments")
    assert.deepEqual(await request?.body, { payment_method_id: "1", subscription_id: subscription.id })
    const fixture = payments.get(transaction.id)
    assert.ok(fixture)
    fixture.payment.status = "failed"
    fixture.payment.failure_reason = "رفض تجريبي"
    assert.equal((await getPayment(transaction.id)).failure_reason, "رفض تجريبي")
    const retry = await createPayment({ payment_method_id: "1", subscription_id: subscription.id })
    const retriedFixture = payments.get(retry.transaction.id)
    assert.ok(retriedFixture)
    retriedFixture.payment.created_at = new Date(Date.now() - 9_000).toISOString()
    assert.equal((await getPayment(retry.transaction.id)).status, "succeeded")
    assert.equal((await subscriptionsApi.getMySubscription(subscription.id)).deliveries?.length, plan.deliveries_count)
    assert.equal((await subscriptionsApi.requestSubscriptionCancellation(subscription.id)).status, "pending")
    const notifications = await account.listMyNotifications({ status: "unread", page: 1 })
    assert.ok(notifications.data.some(({ subscription_id }) => subscription_id === subscription.id))
    assert.equal((await account.updateMyNotification(notifications.data[0].id, { status: "read" })).status, "read")
  })

  await t.test("payment initiation accepts a mock transaction settled in the HTTP 200 response", async () => {
    const now = new Date().toISOString()
    const settlement: Schemas["PaymentInitiation"] = {
      transaction: {
        id: "991", subscription_id: "57", payment_method_id: "1",
        amount: 25_000, status: "succeeded", created_at: now, updated_at: now,
      },
      payment_url: null,
      gateway_action: { mock: true },
    }
    server.use(mockHttp.post("/api/v1/payments", () => HttpResponse.json(settlement, { status: 200 })))
    try {
      const start = traffic.length
      const result = await createPayment({ payment_method_id: "1", subscription_id: "57" })
      assert.deepEqual(result, settlement)
      assert.equal(traffic.slice(start).filter(({ url }) => url.pathname === "/api/v1/payments").length, 1)
      assert.doesNotThrow(() => openHostedPayment(result))
    } finally {
      server.resetHandlers()
    }
  })

  await t.test("a stale refresh cannot replace a newer session", async () => {
    const current = getSession()
    assert.ok(current)
    const next = await auth.login(demo)
    const entered = createGate()
    const release = createGate()
    server.use(mockHttp.post("/api/v1/auth/refresh", async () => {
      entered.open()
      await release.promise
      return HttpResponse.json({ ...current, access_token: "late-refresh-fixture" })
    }))
    setSession({ ...current, access_token: "expired-refresh-fixture" })
    const oldRequest = account.getMyProfile()
    const failed = assert.rejects(oldRequest)
    await Promise.race([entered.promise, failed.then(() => assert.fail("Refresh never started"))])
    setSession(next)
    release.open()
    await failed
    assert.equal(getSession()?.access_token, next.access_token)
    server.resetHandlers()
  })

  await t.test("only a rejected refresh token ends the session: 403, network and 5xx keep it", async () => {
    const forbidden = { error: { code: "FORBIDDEN", message: "غير مسموح.", details: [] } }
    const started = await auth.login(demo)
    setSession(started)

    server.use(mockHttp.get("/api/v1/me", () => HttpResponse.json(forbidden, { status: 403 })))
    await assert.rejects(auth.getMe(), statusIs(403))
    assert.equal(getSession()?.refresh_token, started.refresh_token, "403 must not refresh or log out")
    server.resetHandlers()

    server.use(mockHttp.post("/api/v1/auth/refresh", () => HttpResponse.error()))
    setSession({ ...started, access_token: "expired-offline-fixture" })
    await assert.rejects(auth.getMe())
    assert.equal(getSession()?.refresh_token, started.refresh_token, "a network failure must keep the session")
    server.resetHandlers()

    server.use(mockHttp.post("/api/v1/auth/refresh", () => HttpResponse.json({ error: { code: "INTERNAL", message: "خطأ.", details: [] } }, { status: 503 })))
    setSession({ ...started, access_token: "expired-5xx-fixture" })
    await assert.rejects(auth.getMe())
    assert.equal(getSession()?.refresh_token, started.refresh_token, "a 5xx refresh must keep the session")
    server.resetHandlers()

    server.use(mockHttp.post("/api/v1/auth/refresh", () => HttpResponse.json({ error: { code: "UNAUTHORIZED", message: "انتهت الجلسة.", details: [] } }, { status: 401 })))
    setSession({ ...started, access_token: "expired-rejected-fixture" })
    await assert.rejects(auth.getMe(), statusIs(401))
    assert.equal(getSession(), undefined, "a rejected refresh token ends the session")
    server.resetHandlers()
  })

  await t.test("both demo accounts use the same authenticated API and seeded data", async () => {
    await assert.rejects(auth.login({ phone: "+963900000429", password: "password123" }), statusIs(429))
    const loggedIn = await auth.login({ phone: "+963996887994", password: "password123" })
    useAuthStore.getState().startSession(loggedIn)
    assert.equal((await account.getMyProfile()).id, loggedIn.user.id)
    useAuthStore.getState().updateTokens({ ...loggedIn, access_token: "expired-shared-fixture" })
    const start = traffic.length
    const [shared, local] = await Promise.all([auth.getMe(), account.getMyProfile()])
    assert.equal(shared.id, loggedIn.user.id)
    assert.equal(local.id, loggedIn.user.id)
    assert.equal(traffic.slice(start).filter(({ url }) => url.pathname.endsWith("/auth/refresh")).length, 1)
    assert.notEqual(useAuthStore.getState().refreshToken, loggedIn.refresh_token)
    assert.equal((await ordersApi.getMyOrder("10250")).id, "10250")
    assert.equal((await subscriptionsApi.getMySubscription("9")).status, "pending_payment")
    assert.ok((await account.listMyNotifications({ status: "unread" })).meta.total > 0)
    await signOut()
    assert.equal(useAuthStore.getState().user, null)
    assert.equal(getSession(), undefined)
  })

  await t.test("catalog and checkout use one cart with guest adoption and channel validation", async () => {
    const cart = useCartStore.getState()
    const shippingProduct = await getProduct("3")
    const regularProduct = await getProduct("1")
    assert.equal(cart.addItem("guest", shippingProduct, 2, "shipping").status, "added")
    assert.deepEqual(cart.addItem("guest", regularProduct, 1, "regular"), { status: "conflict", reason: "order_type" })
    cart.setShippingCountry("1")
    const authResult = await auth.login(demo)
    setSession(authResult)
    const { carts, shippingCountryId } = useCartStore.getState()
    const adopted = getCart(carts, authResult.user.id)
    assert.equal(adopted.orderType, "shipping")
    assert.equal(adopted.items[0]?.quantity, 2)
    assert.equal(getCart(carts, "guest").items.length, 0)
    assert.equal(shippingCountryId, "1")
    cart.clear(authResult.user.id)
    await signOut()
  })
})
