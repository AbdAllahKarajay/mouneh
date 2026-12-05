/**
 * @component ChatWidget
 * @feature chatbot (shared)
 * @purpose «مساعد مونة»: the floating chat button (bottom end = bottom left in RTL) and its panel, as Figma «حالات عرض الشات بوت».
 * @rules - Pages (Figma «وين في تشات»): home, products, product details, grandmas, boxes, subscriptions (not their checkout
 *          / payment), shipping and occasions, cart, profile (/account). Elsewhere the button is not there and an open
 *          panel closes. The socket opens on the first open only (chat-store). The pill «كيف بقدر ساعدك؟» stays above
 *          the closed button (Figma), 1.2s after the opening splash is gone; its X hides it for this tab.
 *        - Panel 380×560 (white, radius 20) above the 62px button on tablets and up, a full screen sheet on phones.
 *          Header burgundy with Mouna's face, «مساعد مونة» and «يساعدك تستخدم الموقع»; a status dot on the face.
 *        - Thread: questions in burgundy on the start side, replies in sand on the end side (radius 16, 4 at the tail).
 *          Under the welcome: two suggested questions + the privacy note; after each reply, two questions not asked yet.
 *        - States drawn in Figma: typing dots («عم يجهز الرد...»), streaming caret («عم يكتب الرد...»), a reply cut off
 *          (faded part + pink card «إعادة إرسال سؤالك»), session over (card «إعادة الاتصال», «غير متصل»), reconnecting
 *          (dots bubble, «بانتظار الاتصال...»). Same pattern for the rest: wait / rate limits (card with a countdown ring,
 *          the resend waits for it), unavailable (card with «تواصل معنا»), refused question (card, text back in the
 *          field), questions left today, too long (counter + the field shakes).
 *        - Enter sends, Shift+Enter adds a line. Auto-scroll only while the visitor is at the bottom.
 *        - Accessibility: the list is role="log"; finished replies are announced once in a polite live region; Esc closes
 *          and focus goes back to the button. Not modal: the page stays usable behind it on desktop.
 *        - Motion: chatbot.css (button arrival and icon swap, panel grows from the button, bubbles rise from their side,
 *          cards unroll, chips slide in, dots, caret, countdown ring, the plane flies off on send, shake on a refused send).
 * @data useChatStore (shared/chatbot/chat-store)
 * @used-by features/header-actions/HeaderActions (lazy)
 * @spec Figma «حالات عرض الشات بوت» · backend chatbot-frontend-handoff.md
 */
import "@/shared/styles/motion.css"
import "@/shared/styles/b-tokens.css"
import "./chatbot.css"
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode, type RefObject } from "react"
import { Clock, Info, MessageCircleText, RefreshCw, RotateCcw, Send, X } from "lucide-react"
import { Link, useLocation } from "react-router-dom"
import { cn } from "@/lib/utils"
import { useSplashDone } from "@/shared/splash/splash-state"
import { ChatMessageText } from "./ChatMessageText"
import { MAX_MESSAGE_LENGTH, useChatStore, type ChatMessage, type ChatStatus } from "./chat-store"
import { CHAT_LABELS as L } from "./labels"

const TEASER_KEY = "mouneh.chat.teaser"
const AVATAR = "/images/grandma-icon.png"

/** Figma «وين في تشات». */
const CHAT_PAGES = [/^\/$/, /^\/products(\/|$)/, /^\/grandmas(\/|$)/, /^\/subscriptions(\/[^/]+)?\/?$/, /^\/shipping(\/|$)/, /^\/events(\/|$)/, /^\/cart\/?$/, /^\/account(\/|$)/]

export default function ChatWidget() {
  const { pathname } = useLocation()
  const here = CHAT_PAGES.some((page) => page.test(pathname))
  const open = useChatStore((s) => s.open)
  const setOpen = useChatStore((s) => s.setOpen)

  useEffect(() => {
    if (!here && useChatStore.getState().open) setOpen(false)
  }, [here, setOpen])

  return here ? <Launcher open={open} setOpen={setOpen} /> : null
}

function Launcher({ open, setOpen }: { open: boolean; setOpen: (open: boolean) => void }) {
  const launcher = useRef<HTMLButtonElement>(null)
  const unseen = useUnseenReply(open)
  const teaser = useTeaser(open)

  // The panel stays mounted while it plays its exit.
  const [shown, setShown] = useState(open)
  const [leaving, setLeaving] = useState(false)
  if (open && (!shown || leaving)) {
    setShown(true)
    setLeaving(false)
  }
  if (!open && shown && !leaving) setLeaving(true)
  useEffect(() => {
    if (!leaving) return
    const timer = window.setTimeout(() => {
      setShown(false)
      setLeaving(false)
    }, 190)
    return () => window.clearTimeout(timer)
  }, [leaving])

  const close = () => {
    setOpen(false)
    launcher.current?.focus({ preventScroll: true })
  }

  return (
    <div dir="rtl" className="contents">
      {shown && <ChatPanel leaving={leaving} onClose={close} />}

      {teaser.visible && (
        <div className="chat-teaser fixed end-5 bottom-[96px] z-40 flex items-center gap-2.5 rounded-full bg-white py-2 ps-4 pe-2 shadow-[0_8px_24px_-6px_rgb(43_26_20/0.28)] max-sm:end-4 max-sm:bottom-[84px]">
          <button type="button" onClick={() => setOpen(true)} className="text-base font-bold text-brand-ink outline-none focus-visible:underline">
            {L.teaser}
          </button>
          <button
            type="button"
            onClick={teaser.dismiss}
            aria-label={L.dismissTeaser}
            className="m-press grid size-6 shrink-0 place-items-center rounded-full bg-brand-sand text-brand-ink outline-none hover:bg-brand-sand/70 focus-visible:ring-2 focus-visible:ring-brand-orange"
          >
            <X className="size-3.5" strokeWidth={2.5} aria-hidden="true" />
          </button>
        </div>
      )}

      <button
        ref={launcher}
        type="button"
        onClick={() => (open ? close() : setOpen(true))}
        aria-label={open ? L.close : L.open}
        aria-expanded={open}
        aria-controls="mouneh-chat"
        className={cn(
          "chat-launcher m-press fixed end-5 bottom-5 z-40 grid size-[62px] place-items-center rounded-full bg-brand-burgundy text-brand-cream shadow-[0_10px_26px_rgb(122_31_43/0.4)] outline-none focus-visible:ring-4 focus-visible:ring-brand-orange/60 max-sm:end-4 max-sm:bottom-4 max-sm:size-[54px]",
          open && "max-sm:hidden",
        )}
      >
        {teaser.visible && <span aria-hidden="true" className="chat-breathe absolute inset-0 rounded-full bg-brand-burgundy" />}
        <span key={open ? "x" : "chat"} className="chat-launcher-icon relative grid place-items-center">
          {open ? <X className="size-6" strokeWidth={2.25} aria-hidden="true" /> : <MessageCircleText className="size-7" strokeWidth={1.9} aria-hidden="true" />}
        </span>
        {unseen && !open && (
          <span aria-hidden="true" className="m-pop-in absolute -top-0.5 -end-0.5 size-4 rounded-full border-2 border-brand-cream bg-brand-orange" />
        )}
      </button>
    </div>
  )
}

/* ------------------------------------------------------------------------------------------------------------------ */

function ChatPanel({ leaving, onClose }: { leaving: boolean; onClose: () => void }) {
  const status = useChatStore((s) => s.status)
  const messages = useChatStore((s) => s.messages)
  const pending = useChatStore((s) => s.pending)
  const notice = useChatStore((s) => s.notice)
  const reset = useChatStore((s) => s.reset)
  const send = useChatStore((s) => s.send)
  const input = useRef<HTMLTextAreaElement>(null)
  const { list, onScroll, stickToBottom } = useStickyScroll(messages, pending, status, notice)
  const announcement = useReplyAnnouncement(messages)

  const asked = messages.some((m) => m.role === "user")
  const last = messages.at(-1)
  const streamingStarted = last?.role === "bot" && last.state === "streaming" && Boolean(last.text)
  const failedIndex = messages.findLastIndex((m) => m.state === "failed")
  // The cut card goes after the faded part of the reply, or under the question when nothing arrived.
  const cardAfter = failedIndex < 0 ? -1 : messages[failedIndex + 1]?.state === "cut" ? failedIndex + 1 : failedIndex
  const online = status === "online"
  const followUps = asked && online && !pending && last?.role === "bot" && last.state === "done" ? unasked(messages).slice(0, 2) : []
  const showNotice = notice && failedIndex < 0 && online && !["INTERRUPTED", "TOO_MANY_CONNECTIONS", "CHATBOT_DISABLED"].includes(notice.code)

  useEffect(() => {
    // A keyboard on a phone would cover half the welcome: focus the field on larger screens only.
    if (window.matchMedia("(min-width: 640px)").matches) input.current?.focus({ preventScroll: true })
  }, [])

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      event.stopPropagation()
      onClose()
    }
  }

  const ask = (text: string) => {
    stickToBottom()
    send(text)
  }

  return (
    <section
      id="mouneh-chat"
      role="dialog"
      aria-modal="false"
      aria-labelledby="mouneh-chat-title"
      data-leaving={leaving || undefined}
      onKeyDown={onKeyDown}
      className="chat-panel fixed end-5 bottom-[96px] z-45 flex h-[min(560px,calc(100dvh-120px))] w-[380px] flex-col overflow-hidden rounded-[20px] bg-white text-brand-ink shadow-[0_20px_60px_rgb(43_26_20/0.28)] max-sm:inset-0 max-sm:h-dvh max-sm:w-full max-sm:rounded-none"
    >
      <ChatHeader status={status} canReset={asked && !pending} onReset={reset} onClose={onClose} />

      <div ref={list} onScroll={onScroll} role="log" aria-label={L.title} className="flex-1 overflow-y-auto overscroll-contain px-[18px] pt-[18px] pb-3">
        <ul className="flex flex-col gap-3">
          <BotBubble>{L.welcome}</BotBubble>
          {!asked && (
            <>
              <Chips items={L.suggestions.slice(0, 2)} disabled={!online || pending} onPick={ask} />
              <li className="chat-card flex items-start gap-2 rounded-[10px] bg-brand-cream px-3 py-[9px] text-[13px] leading-snug font-light text-(--b-text-soft)">
                <Info className="mt-px size-4 shrink-0" aria-hidden="true" />
                {L.privacy}
              </li>
            </>
          )}
          {messages.map((message, index) => (
            <MessageRow key={message.id} message={message} grouped={messages[index - 1]?.role === message.role}>
              {index === cardAfter && <CutCard questionId={messages[failedIndex].id} />}
            </MessageRow>
          ))}
          {pending && !streamingStarted && (
            <li className="chat-bubble flex self-end" data-role="bot">
              <span role="status" aria-label={L.typing} className="chat-dots flex items-center gap-1 rounded-2xl rounded-ee-[4px] bg-brand-sand px-4 py-3.5">
                <span className="size-2 rounded-full bg-brand-burgundy" />
                <span className="size-2 rounded-full bg-brand-burgundy/70" />
                <span className="size-2 rounded-full bg-brand-burgundy/45" />
              </span>
            </li>
          )}
          {followUps.length > 0 && <Chips key={last?.id} items={followUps} disabled={false} onPick={ask} />}
          {showNotice && <NoticeCard code={notice.code} message={notice.message} />}
          <StatusCard status={status} />
        </ul>
      </div>

      <Composer inputRef={input} onSend={ask} />
      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </section>
  )
}

/** Suggested questions the visitor has not asked yet, in the order of the list. */
function unasked(messages: ChatMessage[]) {
  const asked = new Set(messages.filter((m) => m.role === "user").map((m) => m.text.trim()))
  return L.suggestions.filter((text) => !asked.has(text))
}

/* ------------------------------------------------------------------------------------------------------------------ */

const STATUS_DOT: Record<ChatStatus, string> = {
  idle: "bg-brand-sand",
  connecting: "bg-brand-orange animate-pulse motion-reduce:animate-none",
  online: "bg-brand-olive",
  offline: "bg-brand-orange animate-pulse motion-reduce:animate-none",
  stopped: "bg-brand-sand",
  disabled: "bg-brand-sand",
}

function ChatHeader({ status, canReset, onReset, onClose }: { status: ChatStatus; canReset: boolean; onReset: () => void; onClose: () => void }) {
  const iconButton =
    "m-press grid size-[30px] place-items-center rounded-full bg-brand-cream/15 text-brand-cream outline-none transition-colors hover:bg-brand-cream/25 focus-visible:ring-2 focus-visible:ring-brand-orange"
  return (
    <header className="flex items-center gap-3 bg-brand-burgundy px-[18px] py-3.5 text-brand-cream max-sm:pt-[max(0.875rem,env(safe-area-inset-top))]">
      <span className="relative shrink-0">
        <img src={AVATAR} alt="" width={44} height={44} className="size-11 rounded-full bg-brand-cream object-cover p-0.5" />
        <span aria-hidden="true" className={cn("absolute -bottom-0.5 -end-0.5 size-3.5 rounded-full border-2 border-brand-burgundy transition-colors", STATUS_DOT[status])} />
      </span>
      <div className="min-w-0 flex-1">
        <h2 id="mouneh-chat-title" className="text-lg leading-tight font-bold">
          {L.title}
        </h2>
        <p className="mt-1 truncate text-[13px] leading-tight font-light text-brand-cream/80">
          {L.subtitle}
          <span className="sr-only" aria-live="polite">
            {" "}
            · {L.status[status]}
          </span>
        </p>
      </div>
      {canReset && (
        <button type="button" onClick={onReset} aria-label={L.clear} title={L.clear} className={cn(iconButton, "m-fade")}>
          <RotateCcw className="size-4" aria-hidden="true" />
        </button>
      )}
      <button type="button" onClick={onClose} aria-label={L.close} className={iconButton}>
        <X className="size-4" strokeWidth={2.5} aria-hidden="true" />
      </button>
    </header>
  )
}

const botBubble = "rounded-2xl rounded-ee-[4px] bg-brand-sand px-4 py-3 text-base leading-relaxed font-light"

function BotBubble({ children }: { children: ReactNode }) {
  return (
    <li className="chat-bubble flex max-w-[85%] self-end" data-role="bot">
      <p className={botBubble}>{children}</p>
    </li>
  )
}

function MessageRow({ message, grouped, children }: { message: ChatMessage; grouped: boolean; children?: ReactNode }) {
  const user = message.role === "user"
  if (message.state === "streaming" && !message.text) return null // the typing dots stand in until the first token
  return (
    <>
      <li className={cn("chat-bubble flex", user ? "self-start" : "self-end", grouped && "-mt-1.5", "max-w-[85%]")} data-role={user ? "user" : "bot"}>
        <p
          dir="rtl"
          className={cn(
            "break-words whitespace-pre-wrap [unicode-bidi:plaintext]",
            user
              ? "rounded-2xl rounded-es-[4px] bg-brand-burgundy px-4 py-2.5 text-[15px] leading-relaxed text-brand-cream"
              : message.state === "cut"
                ? "line-clamp-2 rounded-2xl rounded-ee-[4px] bg-brand-cream px-4 py-3 text-base leading-relaxed font-light text-(--b-text-subtle) transition-opacity"
                : botBubble,
            message.state === "streaming" && "chat-caret",
          )}
        >
          <span className="sr-only">{user ? L.you : L.bot}: </span>
          <ChatMessageText text={message.state === "cut" ? `${message.text.trim()}…` : message.text} />
        </p>
      </li>
      {children}
    </>
  )
}

function Chips({ items, disabled, onPick }: { items: readonly string[]; disabled: boolean; onPick: (text: string) => void }) {
  return (
    <li className="self-start">
      <span className="sr-only">{L.suggestionsLabel}</span>
      <ul className="chat-chips flex flex-col items-start gap-2">
        {items.map((text) => (
          <li key={text}>
            <button
              type="button"
              disabled={disabled}
              onClick={() => onPick(text)}
              className="m-press rounded-full border border-brand-burgundy bg-white px-3.5 py-1.5 text-base leading-snug font-light text-brand-burgundy outline-none transition-[background-color,color,transform] duration-200 hover:-translate-y-0.5 hover:bg-brand-burgundy hover:text-brand-cream focus-visible:ring-2 focus-visible:ring-brand-orange disabled:pointer-events-none disabled:opacity-50"
            >
              {text}
            </button>
          </li>
        ))}
      </ul>
    </li>
  )
}

/* State cards ------------------------------------------------------------------------------------------------------- */

const cardButton =
  "m-press inline-flex items-center gap-1.5 rounded-lg bg-brand-burgundy px-3.5 py-2 text-sm leading-none font-bold text-brand-cream outline-none transition-opacity hover:bg-brand-burgundy/90 focus-visible:ring-2 focus-visible:ring-brand-orange disabled:opacity-50"

function Card({ tone, children, action }: { tone: "error" | "sand"; children: ReactNode; action?: ReactNode }) {
  return (
    <li
      role="status"
      className={cn(
        "chat-card flex w-[90%] flex-col gap-3 self-end rounded-[14px] border px-4 py-3.5 text-sm leading-relaxed font-light text-(--b-text-soft)",
        tone === "error" ? "border-brand-burgundy/20 bg-brand-burgundy/[0.07]" : "border-transparent bg-brand-sand",
      )}
    >
      {children}
      {action && <span className="flex justify-end">{action}</span>}
    </li>
  )
}

/** A reply that broke off (or a question that hit a limit): resend, after the wait if there is one. */
function CutCard({ questionId }: { questionId: string }) {
  const notice = useChatStore((s) => s.notice)
  const cooldownUntil = useChatStore((s) => s.cooldownUntil)
  const canRetry = useChatStore((s) => s.status === "online" && !s.pending)
  const retry = useChatStore((s) => s.retry)
  const seconds = useCountdown(cooldownUntil)
  const waiting = seconds > 0
  const text = notice && notice.code !== "INTERRUPTED" && notice.message ? notice.message : L.cutReply
  return (
    <Card
      tone={waiting ? "sand" : "error"}
      action={
        <button type="button" onClick={() => retry(questionId)} disabled={!canRetry || waiting} className={cardButton}>
          <RefreshCw className="size-3.5" aria-hidden="true" />
          {L.retry}
        </button>
      }
    >
      <span className="flex items-start gap-2.5">
        {waiting && <CountdownRing seconds={seconds} until={cooldownUntil} />}
        <span>
          {text}
          {waiting && <span className="mt-0.5 block font-bold text-brand-burgundy tabular-nums">{L.waitFor(seconds)}</span>}
        </span>
      </span>
    </Card>
  )
}

/** Notices that do not cost the question (refused text handed back, a reply already on its way). */
function NoticeCard({ code, message }: { code: string; message: string }) {
  const dismiss = useChatStore((s) => s.dismissNotice)
  return (
    <Card
      key={code}
      tone="sand"
      action={
        <button type="button" onClick={dismiss} className="rounded-md px-2 py-1 text-sm font-bold text-brand-burgundy outline-none hover:underline focus-visible:ring-2 focus-visible:ring-brand-orange">
          {L.dismiss}
        </button>
      }
    >
      <span className="flex items-start gap-2">
        <Info className="mt-0.5 size-4 shrink-0 text-brand-burgundy" aria-hidden="true" />
        {message}
      </span>
    </Card>
  )
}

/** The connection: reconnecting by itself, over (reconnect by hand) or the chat switched off. */
function StatusCard({ status }: { status: ChatStatus }) {
  const reconnect = useChatStore((s) => s.reconnect)
  const notice = useChatStore((s) => s.notice)
  if (status === "offline") {
    return (
      <li className="chat-bubble flex max-w-[90%] self-end" data-role="bot">
        <p role="status" className="flex items-center gap-2 rounded-2xl rounded-ee-[4px] bg-brand-sand px-4 py-3 text-sm leading-relaxed font-light text-(--b-text-soft)">
          {L.reconnecting}
          <span aria-hidden="true" className="chat-dots flex shrink-0 items-center gap-1">
            <span className="size-1.5 rounded-full bg-brand-burgundy" />
            <span className="size-1.5 rounded-full bg-brand-burgundy/70" />
            <span className="size-1.5 rounded-full bg-brand-burgundy/45" />
          </span>
        </p>
      </li>
    )
  }
  if (status === "stopped") {
    return (
      <Card
        tone="sand"
        action={
          <button type="button" onClick={reconnect} className={cardButton}>
            <RefreshCw className="size-3.5" aria-hidden="true" />
            {L.reconnect}
          </button>
        }
      >
        {L.stopped}
      </Card>
    )
  }
  if (status === "connecting") {
    return (
      <li className="chat-bubble flex self-end text-xs text-(--b-text-subtle)" data-role="bot" role="status">
        <RefreshCw className="chat-spin me-1.5 size-3.5" aria-hidden="true" />
        {L.placeholder.connecting}
      </li>
    )
  }
  if (status === "disabled") {
    return (
      <Card
        tone="sand"
        action={
          <Link to="/contact" className={cardButton}>
            {L.contact}
          </Link>
        }
      >
        {notice?.code === "CHATBOT_DISABLED" && notice.message ? notice.message : L.disabled}
      </Card>
    )
  }
  return null
}

function CountdownRing({ seconds, until }: { seconds: number; until: number }) {
  // The ring length is the whole wait as it was first seen, so it empties evenly.
  const [total, setTotal] = useState({ until: 0, seconds: 0 })
  if (seconds > 0 && total.until !== until) setTotal({ until, seconds })
  return (
    <span className="relative grid size-9 shrink-0 place-items-center" aria-hidden="true">
      <svg viewBox="0 0 36 36" className="absolute inset-0 size-9 -rotate-90">
        <circle cx="18" cy="18" r="16" fill="none" strokeWidth="2.5" className="stroke-brand-cream" />
        <circle
          key={until}
          cx="18"
          cy="18"
          r="16"
          pathLength={1}
          fill="none"
          strokeWidth="2.5"
          strokeLinecap="round"
          className="chat-ring stroke-brand-burgundy"
          style={{ "--chat-wait": `${seconds}s`, strokeDashoffset: 1 - seconds / Math.max(total.seconds, seconds) } as CSSProperties}
        />
      </svg>
      <Clock className="size-4 text-brand-burgundy" />
    </span>
  )
}

/* Composer ---------------------------------------------------------------------------------------------------------- */

function Composer({ inputRef, onSend }: { inputRef: RefObject<HTMLTextAreaElement | null>; onSend: (text: string) => void }) {
  const status = useChatStore((s) => s.status)
  const pending = useChatStore((s) => s.pending)
  const streaming = useChatStore((s) => s.messages.at(-1)?.state === "streaming" && Boolean(s.messages.at(-1)?.text))
  const cooldownUntil = useChatStore((s) => s.cooldownUntil)
  const remaining = useChatStore((s) => s.remaining)
  const draft = useChatStore((s) => s.draft)
  const seconds = useCountdown(cooldownUntil)
  const [text, setText] = useState("")
  const [sent, setSent] = useState(0)
  const [shake, setShake] = useState(0)

  // INVALID_MESSAGE hands the question back to edit.
  const [draftKey, setDraftKey] = useState(draft?.key)
  if (draft && draft.key !== draftKey) {
    setDraftKey(draft.key)
    setText(draft.text)
  }

  const online = status === "online"
  const inputOff = !online || pending
  const waiting = seconds > 0
  const tooLong = text.length > MAX_MESSAGE_LENGTH
  const canSend = !inputOff && !waiting && text.trim().length > 0 && !tooLong
  const placeholder = pending
    ? streaming
      ? L.placeholder.writing
      : L.placeholder.preparing
    : status === "online"
      ? waiting
        ? L.placeholder.cooldown
        : L.placeholder.ready
      : status === "offline"
        ? L.placeholder.waiting
        : status === "disabled"
          ? L.placeholder.disabled
          : status === "stopped"
            ? L.placeholder.stopped
            : L.placeholder.connecting

  const wasOff = useRef(inputOff)
  useEffect(() => {
    // Give the field its focus back once a reply has finished (it was disabled meanwhile).
    if (wasOff.current && !inputOff && window.matchMedia("(min-width: 640px)").matches) inputRef.current?.focus({ preventScroll: true })
    wasOff.current = inputOff
  }, [inputOff, inputRef])

  const submit = () => {
    if (tooLong) setShake((n) => n + 1)
    if (!canSend) return
    onSend(text)
    setText("")
    setSent((n) => n + 1)
  }

  const lowOnQuestions = remaining && remaining.day <= 5

  return (
    <div className="border-t border-brand-sand bg-brand-cream px-3.5 pt-3 pb-3.5 max-sm:pb-[max(0.875rem,env(safe-area-inset-bottom))]">
      {lowOnQuestions && (
        <p key={remaining.day} className="m-fade mb-2 text-center text-xs font-light text-(--b-text-soft)" aria-live="polite">
          {L.remainingToday(remaining.day)}
        </p>
      )}
      <form
        onSubmit={(event) => {
          event.preventDefault()
          submit()
        }}
        className="flex items-end gap-2.5"
      >
        <label htmlFor="mouneh-chat-input" className="sr-only">
          {L.inputLabel}
        </label>
        <div
          key={shake}
          className={cn(
            "flex min-h-[52px] min-w-0 flex-1 items-center rounded-[14px] border border-brand-sand bg-white px-3.5 transition-colors focus-within:border-brand-burgundy/50",
            inputOff && "bg-white/60",
            tooLong && "border-brand-burgundy",
            shake > 0 && "chat-shake",
          )}
        >
          <textarea
            id="mouneh-chat-input"
            ref={inputRef}
            dir="auto"
            rows={1}
            value={text}
            disabled={inputOff}
            maxLength={MAX_MESSAGE_LENGTH + 200}
            aria-invalid={tooLong || undefined}
            aria-describedby={tooLong ? "mouneh-chat-count" : undefined}
            onChange={(event) => setText(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                event.preventDefault()
                submit()
              }
            }}
            placeholder={placeholder}
            className="max-h-32 w-full resize-none bg-transparent py-3 text-[15px] leading-6 font-light text-brand-ink outline-none [field-sizing:content] placeholder:text-(--b-text-subtle) disabled:cursor-not-allowed"
          />
        </div>
        <button
          type="submit"
          disabled={!canSend}
          aria-label={waiting ? L.waitFor(seconds) : L.send}
          className="m-press grid size-12 shrink-0 place-items-center overflow-hidden rounded-[12px] bg-brand-burgundy text-brand-cream outline-none transition-colors enabled:hover:bg-brand-burgundy/90 focus-visible:ring-2 focus-visible:ring-brand-orange disabled:bg-brand-burgundy/35"
        >
          <span key={sent} className={cn("grid place-items-center", sent > 0 && "chat-fly")}>
            <Send className="size-5 -scale-x-100" strokeWidth={2} aria-hidden="true" />
          </span>
        </button>
      </form>
      {text.length > MAX_MESSAGE_LENGTH * 0.8 && (
        <p id="mouneh-chat-count" className={cn("mt-1.5 px-1 text-xs tabular-nums", tooLong ? "font-bold text-brand-burgundy" : "text-(--b-text-soft)")} aria-live="polite">
          {tooLong ? L.tooLong(MAX_MESSAGE_LENGTH) : `${text.length}/${MAX_MESSAGE_LENGTH}`}
        </p>
      )}
    </div>
  )
}

/* Hooks ------------------------------------------------------------------------------------------------------------ */

/** Seconds left until `until` (epoch ms), ticking once a second; 0 when over. */
function useCountdown(until: number) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (until <= Date.now()) return
    let timer = 0
    const tick = () => {
      const current = Date.now()
      setNow(current)
      if (current < until) timer = window.setTimeout(tick, (until - current) % 1000 || 1000)
    }
    timer = window.setTimeout(tick, 0)
    return () => window.clearTimeout(timer)
  }, [until])
  return Math.max(0, Math.ceil((until - now) / 1000))
}

/** Follows new text (and new state cards) only while the visitor reads the end of the conversation. */
function useStickyScroll(...deps: unknown[]) {
  const list = useRef<HTMLDivElement>(null)
  const atBottom = useRef(true)
  const onScroll = () => {
    const node = list.current
    if (node) atBottom.current = node.scrollHeight - node.scrollTop - node.clientHeight < 48
  }
  useLayoutEffect(() => {
    const node = list.current
    if (node && atBottom.current) node.scrollTop = node.scrollHeight
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
  return { list, onScroll, stickToBottom: () => (atBottom.current = true) }
}

/** The text of a reply that finished while the panel is open, for the screen reader (history is not read again). */
function useReplyAnnouncement(messages: ChatMessage[]) {
  const lastDone = messages.findLast((m) => m.role === "bot" && m.state === "done")
  const [seen] = useState(lastDone?.id)
  return lastDone && lastDone.id !== seen ? L.replied(lastDone.text) : ""
}

/** A reply that arrived while the panel was closed puts a dot on the button. */
function useUnseenReply(open: boolean) {
  const count = useChatStore((s) => s.messages.filter((m) => m.role === "bot" && m.state === "done").length)
  const [seen, setSeen] = useState(count)
  if (open && seen !== count) setSeen(count)
  return !open && count > seen
}

/** «كيف بقدر ساعدك؟» stays above the closed button (Figma), shortly after the page arrives (after the opening splash,
 *  when it plays). Its X hides it for this tab (sessionStorage); opening the chat hides it while the panel is open. */
function useTeaser(open: boolean) {
  const splashDone = useSplashDone()
  const [ready, setReady] = useState(false)
  const [dismissed, setDismissed] = useState(teaserDismissed)
  useEffect(() => {
    if (!splashDone) return
    const show = window.setTimeout(() => setReady(true), 1200)
    return () => window.clearTimeout(show)
  }, [splashDone])
  const dismiss = () => {
    setDismissed(true)
    try {
      sessionStorage.setItem(TEASER_KEY, "1")
    } catch {
      // ignore
    }
  }
  return { visible: ready && !dismissed && !open, dismiss }
}

function teaserDismissed() {
  try {
    return sessionStorage.getItem(TEASER_KEY) === "1"
  } catch {
    return false
  }
}
