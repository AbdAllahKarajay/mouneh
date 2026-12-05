/**
 * @component ChatWidget
 * @feature chatbot (shared)
 * @purpose «اسأل مونة»: the floating chat button (bottom start, right in RTL) and its panel, on every MainLayout page.
 * @rules - The socket opens on the first open only (chat-store). A one-time teaser invites the visitor after a few seconds.
 *        - Panel: 380px card above the button on tablets and up, a full screen sheet on phones. Esc / the X close it and
 *          focus goes back to the button. Not modal: the page stays usable behind it on desktop.
 *        - Welcome bubble + suggested questions (until the first question), privacy note and «تواصل معنا» (handoff).
 *        - Enter sends, Shift+Enter adds a line. Input and send are off while a reply streams or the chat is offline;
 *          send is off during a cooldown, with a countdown ring on the button and the seconds in the notice.
 *        - Auto-scroll only while the visitor is at the bottom; their own question always scrolls down.
 *        - Accessibility: the list is role="log"; finished replies are announced once in a polite live region.
 *        - Motion: chatbot.css (launcher arrival, panel grows from the button, bubbles rise from their side, typing dots,
 *          caret, countdown ring). Everything still under prefers-reduced-motion.
 * @data useChatStore (shared/chatbot/chat-store)
 * @used-by features/header-actions/HeaderActions (lazy)
 */
import "@/shared/styles/motion.css"
import "@/shared/styles/b-tokens.css"
import "./chatbot.css"
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type RefObject } from "react"
import { ArrowUp, MessageCircleHeart, RefreshCw, RotateCcw, ShieldCheck, Sparkles, X } from "lucide-react"
import { Link } from "react-router-dom"
import { cn } from "@/lib/utils"
import { ChatMessageText } from "./ChatMessageText"
import { MAX_MESSAGE_LENGTH, useChatStore, type ChatMessage, type ChatStatus } from "./chat-store"
import { CHAT_LABELS as L } from "./labels"

const TEASER_KEY = "mouneh.chat.teaser"
const AVATAR = "/images/grandma-icon.png"

export default function ChatWidget() {
  const open = useChatStore((s) => s.open)
  const setOpen = useChatStore((s) => s.setOpen)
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

      {teaser.visible && !open && (
        <div className="chat-teaser fixed start-5 bottom-[88px] z-40 flex max-w-[240px] items-center gap-2 rounded-2xl rounded-ee-md border border-brand-sand bg-brand-cream py-2.5 ps-4 pe-2 text-sm text-brand-ink shadow-[0_8px_24px_-8px_rgb(43_26_20/0.25)] max-sm:bottom-[76px] max-sm:start-4">
          <button type="button" onClick={() => setOpen(true)} className="text-start outline-none focus-visible:underline">
            <span className="chat-wave me-1" aria-hidden="true">👋</span>
            {L.teaser}
          </button>
          <button
            type="button"
            onClick={teaser.dismiss}
            aria-label={L.dismissTeaser}
            className="grid size-6 shrink-0 place-items-center rounded-full text-(--b-text-soft) outline-none hover:bg-brand-sand focus-visible:ring-2 focus-visible:ring-brand-orange"
          >
            <X className="size-3.5" aria-hidden="true" />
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
          "chat-launcher m-press fixed start-5 bottom-5 z-40 grid size-14 place-items-center rounded-full bg-brand-burgundy text-brand-cream shadow-[0_10px_28px_-8px_rgb(122_31_43/0.6)] outline-none hover:-translate-y-0.5 focus-visible:ring-4 focus-visible:ring-brand-orange/60 max-sm:start-4 max-sm:bottom-4 max-sm:size-[52px]",
          open && "max-sm:hidden",
        )}
      >
        {teaser.visible && !open && <span aria-hidden="true" className="chat-breathe absolute inset-0 rounded-full bg-brand-burgundy" />}
        <span key={open ? "x" : "chat"} className="chat-launcher-icon relative grid place-items-center">
          {open ? <X className="size-6" aria-hidden="true" /> : <MessageCircleHeart className="size-7" aria-hidden="true" />}
        </span>
        {unseen && !open && (
          <span aria-hidden="true" className="m-pop-in absolute -top-0.5 -end-0.5 size-3.5 rounded-full border-2 border-brand-cream bg-brand-orange" />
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
  const reset = useChatStore((s) => s.reset)
  const send = useChatStore((s) => s.send)
  const input = useRef<HTMLTextAreaElement>(null)
  const { list, onScroll, stickToBottom } = useStickyScroll(messages, pending)
  const announcement = useReplyAnnouncement(messages)

  const asked = messages.some((m) => m.role === "user")
  const streamingStarted = messages.at(-1)?.role === "bot" && messages.at(-1)?.state === "streaming" && Boolean(messages.at(-1)?.text)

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
      className="chat-panel fixed start-5 bottom-[92px] z-45 flex h-[min(620px,calc(100dvh-120px))] w-[380px] flex-col overflow-hidden rounded-[20px] border border-brand-sand bg-brand-cream text-brand-ink shadow-[0_24px_60px_-16px_rgb(43_26_20/0.35)] max-sm:inset-0 max-sm:h-dvh max-sm:w-full max-sm:rounded-none max-sm:border-0"
    >
      <ChatHeader status={status} canReset={asked && !pending} onReset={reset} onClose={onClose} />

      <div ref={list} onScroll={onScroll} role="log" aria-label={L.title} className="flex-1 overflow-y-auto overscroll-contain px-4 pt-4 pb-2">
        <ul className="flex flex-col gap-2.5">
          <li className="chat-bubble flex items-end gap-2" data-role="bot">
            <BotAvatar />
            <p className="max-w-[85%] rounded-2xl rounded-es-md bg-white px-3.5 py-2.5 text-[15px] leading-relaxed shadow-[0_1px_0_rgb(43_26_20/0.06)]">
              <span className="chat-wave me-1" aria-hidden="true">👋</span>
              {L.welcome}
            </p>
          </li>
          {messages.map((message, index) =>
            // A reply shows from its first token; until then the typing dots stand in for it.
            message.state === "streaming" && !message.text ? null : (
              <Bubble key={message.id} message={message} grouped={messages[index - 1]?.role === message.role} />
            ),
          )}
          {pending && !streamingStarted && (
            <li className="chat-bubble flex items-end gap-2" data-role="bot">
              <BotAvatar />
              <span role="status" aria-label={L.typing} className="chat-dots flex items-center gap-1 rounded-2xl rounded-es-md bg-white px-4 py-3.5">
                <span className="size-2 rounded-full bg-brand-burgundy" />
                <span className="size-2 rounded-full bg-brand-orange" />
                <span className="size-2 rounded-full bg-brand-olive" />
              </span>
            </li>
          )}
        </ul>

        {!asked && (
          <div className="mt-4">
            <p className="flex items-center gap-1.5 text-xs text-(--b-text-soft)">
              <Sparkles className="size-3.5 text-brand-orange" aria-hidden="true" />
              {L.suggestionsLabel}
            </p>
            <ul className="m-stagger mt-2 flex flex-wrap gap-2">
              {L.suggestions.map((text) => (
                <li key={text}>
                  <button
                    type="button"
                    disabled={status !== "online" || pending}
                    onClick={() => ask(text)}
                    className="m-press rounded-full border border-brand-burgundy/25 bg-white px-3.5 py-2 text-sm text-brand-burgundy outline-none hover:-translate-y-0.5 hover:border-brand-burgundy hover:bg-brand-burgundy hover:text-brand-cream focus-visible:ring-2 focus-visible:ring-brand-orange disabled:pointer-events-none disabled:opacity-50"
                  >
                    {text}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <ChatNoticeBar />
      <Composer inputRef={input} onSend={ask} />
      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </section>
  )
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
    "m-press grid size-9 place-items-center rounded-full text-brand-cream/90 outline-none hover:bg-brand-cream/15 hover:text-brand-cream focus-visible:ring-2 focus-visible:ring-brand-orange"
  return (
    <header className="flex items-center gap-3 bg-brand-burgundy px-4 py-3 text-brand-cream max-sm:pt-[max(0.75rem,env(safe-area-inset-top))]">
      <span className="relative shrink-0">
        <img src={AVATAR} alt="" width={44} height={44} className="size-11 rounded-full bg-brand-cream object-cover p-0.5" />
        <span aria-hidden="true" className={cn("absolute -bottom-0.5 -end-0.5 size-3.5 rounded-full border-2 border-brand-cream", STATUS_DOT[status])} />
      </span>
      <div className="min-w-0 flex-1">
        <h2 id="mouneh-chat-title" className="text-lg leading-tight font-bold">
          {L.title}
        </h2>
        <p key={status} className="m-fade truncate text-xs text-brand-cream/80" aria-live="polite">
          {L.status[status]}
        </p>
      </div>
      {canReset && (
        <button type="button" onClick={onReset} aria-label={L.clear} title={L.clear} className={iconButton}>
          <RotateCcw className="size-[18px]" aria-hidden="true" />
        </button>
      )}
      <button type="button" onClick={onClose} aria-label={L.close} className={iconButton}>
        <X className="size-5" aria-hidden="true" />
      </button>
    </header>
  )
}

function BotAvatar({ hidden = false }: { hidden?: boolean }) {
  return (
    <img
      src={AVATAR}
      alt=""
      width={28}
      height={28}
      className={cn("size-7 shrink-0 rounded-full border border-brand-sand bg-white object-cover", hidden && "invisible")}
    />
  )
}

function Bubble({ message, grouped }: { message: ChatMessage; grouped: boolean }) {
  const retry = useChatStore((s) => s.retry)
  const canRetry = useChatStore((s) => s.status === "online" && !s.pending)
  const user = message.role === "user"
  const text = (
    <p
      dir="rtl"
      className={cn(
        "max-w-[85%] rounded-2xl px-3.5 py-2.5 text-[15px] leading-relaxed break-words whitespace-pre-wrap [unicode-bidi:plaintext]",
        user ? "rounded-ee-md bg-brand-burgundy text-brand-cream" : "rounded-es-md bg-white shadow-[0_1px_0_rgb(43_26_20/0.06)]",
        user && message.state === "failed" && "bg-brand-burgundy/70",
        message.state === "streaming" && "chat-caret",
      )}
    >
      <span className="sr-only">{user ? L.you : L.bot}: </span>
      <ChatMessageText text={message.text} />
    </p>
  )

  if (user) {
    return (
      <li className={cn("chat-bubble flex flex-col items-end", grouped && "-mt-1")} data-role="user">
        {text}
        {message.state === "failed" && (
          <span className="m-enter mt-1 flex items-center gap-2 text-xs text-(--b-text-soft)">
            {L.interrupted}
            <button
              type="button"
              onClick={() => retry(message.id)}
              disabled={!canRetry}
              className="inline-flex items-center gap-1 rounded-full px-2 py-1 font-bold text-brand-burgundy outline-none hover:bg-brand-sand focus-visible:ring-2 focus-visible:ring-brand-orange disabled:opacity-50"
            >
              <RefreshCw className="size-3" aria-hidden="true" />
              {L.retry}
            </button>
          </span>
        )}
      </li>
    )
  }
  return (
    <li className={cn("chat-bubble flex items-end gap-2", grouped && "-mt-1")} data-role="bot">
      <BotAvatar />
      {text}
    </li>
  )
}

/* ------------------------------------------------------------------------------------------------------------------ */

function ChatNoticeBar() {
  const notice = useChatStore((s) => s.notice)
  const status = useChatStore((s) => s.status)
  const remaining = useChatStore((s) => s.remaining)
  const cooldownUntil = useChatStore((s) => s.cooldownUntil)
  const reconnect = useChatStore((s) => s.reconnect)
  const dismiss = useChatStore((s) => s.dismissNotice)
  const seconds = useCountdown(cooldownUntil)

  const stopped = status === "stopped"
  const disabled = status === "disabled"
  const message =
    notice && notice.code !== "INTERRUPTED" ? notice.message : stopped ? L.status.stopped : disabled ? L.status.disabled : ""
  const lowOnMessages = remaining && remaining.day <= 10 && !message && !seconds

  if (!message && !seconds && !lowOnMessages) return null
  const tone = disabled || stopped || notice?.tone === "error" ? "error" : "warning"
  return (
    <div
      key={`${notice?.code ?? status}-${Boolean(seconds)}`}
      role="status"
      className={cn(
        "m-enter mx-3 mb-2 flex items-start gap-2 rounded-xl px-3 py-2 text-[13px] leading-snug",
        lowOnMessages ? "bg-brand-sand/70 text-brand-ink" : tone === "error" ? "bg-(--b-error-surface) text-brand-burgundy" : "bg-(--b-notice) text-(--b-notice-text)",
      )}
    >
      <div className="min-w-0 flex-1">
        {lowOnMessages ? L.remainingToday(remaining.day) : message}
        {seconds > 0 && <span className="block font-bold tabular-nums">{L.waitFor(seconds)}</span>}
        {(stopped || disabled) && (
          <span className="mt-1.5 flex flex-wrap items-center gap-3">
            {stopped && (
              <button type="button" onClick={reconnect} className="inline-flex items-center gap-1 font-bold underline-offset-4 outline-none hover:underline focus-visible:underline">
                <RefreshCw className="size-3.5" aria-hidden="true" />
                {L.reconnect}
              </button>
            )}
            <Link to="/contact" className="font-bold underline underline-offset-4">
              {L.contact}
            </Link>
          </span>
        )}
      </div>
      {notice && !stopped && !disabled && !seconds && (
        <button type="button" onClick={dismiss} aria-label={L.dismissTeaser} className="grid size-5 shrink-0 place-items-center rounded-full outline-none hover:bg-black/5 focus-visible:ring-2 focus-visible:ring-brand-orange">
          <X className="size-3" aria-hidden="true" />
        </button>
      )}
    </div>
  )
}

function Composer({ inputRef, onSend }: { inputRef: RefObject<HTMLTextAreaElement | null>; onSend: (text: string) => void }) {
  const status = useChatStore((s) => s.status)
  const pending = useChatStore((s) => s.pending)
  const cooldownUntil = useChatStore((s) => s.cooldownUntil)
  const draft = useChatStore((s) => s.draft)
  const seconds = useCountdown(cooldownUntil)
  const [text, setText] = useState("")

  // INVALID_MESSAGE hands the question back to edit.
  const [draftKey, setDraftKey] = useState(draft?.key)
  if (draft && draft.key !== draftKey) {
    setDraftKey(draft.key)
    setText(draft.text)
  }

  const offline = status !== "online"
  const inputOff = offline || pending
  const tooLong = text.length > MAX_MESSAGE_LENGTH
  const canSend = !inputOff && seconds === 0 && text.trim().length > 0 && !tooLong
  const wasOff = useRef(inputOff)
  useEffect(() => {
    // Give the field its focus back once a reply has finished (it was disabled meanwhile).
    if (wasOff.current && !inputOff && window.matchMedia("(min-width: 640px)").matches) inputRef.current?.focus({ preventScroll: true })
    wasOff.current = inputOff
  }, [inputOff, inputRef])

  const submit = () => {
    if (!canSend) return
    onSend(text)
    setText("")
  }

  return (
    <div className="border-t border-brand-sand bg-white/60 px-3 pt-2.5 pb-3 max-sm:pb-[max(0.75rem,env(safe-area-inset-bottom))]">
      <form
        onSubmit={(event) => {
          event.preventDefault()
          submit()
        }}
        className="flex items-end gap-2 rounded-2xl border border-brand-sand bg-white p-1.5 ps-3.5 transition-colors focus-within:border-brand-burgundy/50 has-disabled:bg-brand-cream/60"
      >
        <label htmlFor="mouneh-chat-input" className="sr-only">
          {L.inputLabel}
        </label>
        <textarea
          id="mouneh-chat-input"
          ref={inputRef}
          dir="auto"
          rows={1}
          value={text}
          disabled={inputOff}
          maxLength={MAX_MESSAGE_LENGTH + 200}
          aria-invalid={tooLong || undefined}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
              event.preventDefault()
              submit()
            }
          }}
          placeholder={L.placeholder}
          className="max-h-32 min-h-9 flex-1 resize-none bg-transparent py-1.5 text-[15px] leading-6 text-brand-ink outline-none [field-sizing:content] placeholder:text-(--b-text-subtle) disabled:cursor-not-allowed"
        />
        <SendButton disabled={!canSend} seconds={seconds} cooldownUntil={cooldownUntil} />
      </form>
      <div className="mt-2 flex items-center justify-between gap-2 px-1 text-[11px] leading-tight text-(--b-text-soft)">
        <span className="flex items-center gap-1">
          <ShieldCheck className="size-3.5 shrink-0 text-brand-olive" aria-hidden="true" />
          {L.privacy}
        </span>
        {text.length > MAX_MESSAGE_LENGTH * 0.8 ? (
          <span className={cn("shrink-0 tabular-nums", tooLong && "font-bold text-brand-burgundy")} aria-live="polite">
            {tooLong ? L.tooLong(MAX_MESSAGE_LENGTH) : `${text.length}/${MAX_MESSAGE_LENGTH}`}
          </span>
        ) : (
          <Link to="/contact" className="shrink-0 font-bold text-brand-burgundy underline-offset-4 hover:underline">
            {L.contact}
          </Link>
        )}
      </div>
    </div>
  )
}

function SendButton({ disabled, seconds, cooldownUntil }: { disabled: boolean; seconds: number; cooldownUntil: number }) {
  // The ring length is the whole wait as it was first seen, so it empties evenly.
  const [total, setTotal] = useState({ until: 0, seconds: 0 })
  if (seconds > 0 && total.until !== cooldownUntil) setTotal({ until: cooldownUntil, seconds })
  return (
    <button
      type="submit"
      disabled={disabled}
      aria-label={seconds ? L.waitFor(seconds) : L.send}
      className="m-press relative grid size-9 shrink-0 place-items-center rounded-full bg-brand-burgundy text-brand-cream outline-none enabled:hover:scale-105 focus-visible:ring-2 focus-visible:ring-brand-orange disabled:bg-brand-sand disabled:text-(--b-text-subtle)"
    >
      {seconds > 0 ? (
        <>
          <svg viewBox="0 0 36 36" className="absolute inset-0 size-9 -rotate-90" aria-hidden="true">
            <circle
              key={cooldownUntil}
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
          <span className="text-[11px] font-bold text-brand-burgundy tabular-nums">{seconds > 99 ? "99+" : seconds}</span>
        </>
      ) : (
        <ArrowUp className="size-[18px]" strokeWidth={2.5} aria-hidden="true" />
      )}
    </button>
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

/** Follows new text only while the visitor reads the end of the conversation. */
function useStickyScroll(messages: ChatMessage[], pending: boolean) {
  const list = useRef<HTMLDivElement>(null)
  const atBottom = useRef(true)
  const onScroll = () => {
    const node = list.current
    if (node) atBottom.current = node.scrollHeight - node.scrollTop - node.clientHeight < 48
  }
  useLayoutEffect(() => {
    const node = list.current
    if (node && atBottom.current) node.scrollTop = node.scrollHeight
  }, [messages, pending])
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

/** «عندك سؤال؟» once per browser, a few seconds after arriving, gone after a while or when dismissed / opened. */
function useTeaser(open: boolean) {
  const [visible, setVisible] = useState(false)
  const done = () => {
    setVisible(false)
    remember()
  }
  useEffect(() => {
    if (seenTeaser()) return
    const show = window.setTimeout(() => setVisible(true), 4000)
    const hide = window.setTimeout(done, 16000)
    return () => {
      window.clearTimeout(show)
      window.clearTimeout(hide)
    }
  }, [])
  useEffect(() => {
    // Opening the chat counts as having seen the invitation.
    if (open) remember()
  }, [open])
  return { visible: visible && !open, dismiss: done }
}

function seenTeaser() {
  try {
    return localStorage.getItem(TEASER_KEY) === "1"
  } catch {
    return true
  }
}

function remember() {
  try {
    localStorage.setItem(TEASER_KEY, "1")
  } catch {
    // ignore
  }
}
