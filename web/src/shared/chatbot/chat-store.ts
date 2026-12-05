/**
 * @module shared/chatbot/chat-store
 * @purpose The «اسأل مونة» chat: one Socket.IO connection to /chat and the conversation state (Zustand).
 *          Contract: chatbot-socket-contract.md + chatbot-frontend-handoff.md from the backend.
 * @rules - Anonymous socket, opened lazily on the first open of the chat (the server allows 5 sockets per IP).
 *          URL: VITE_CHATBOT_SOCKET_URL's origin (Vite does not proxy /socket.io), else the API origin; path /socket.io.
 *        - One reply at a time: input and send are off while a reply streams, while disconnected and during a cooldown.
 *        - chat:start / chat:token / chat:done build the bot message; chat:error follows the handoff table:
 *          INVALID_MESSAGE puts the text back to edit; RESPONSE_IN_PROGRESS keeps the current reply;
 *          RATE_LIMITED_* / FLOOD_LIMITED / BUSY pause sending for retryAfterSeconds (countdown);
 *          EMPTY_RESPONSE / INTERNAL / a dropped connection keep the partial text as a faded "cut" reply (never saved, gone
 *          on the next question) and offer «إعادة إرسال سؤالك» (Figma);
 *          TOO_MANY_CONNECTIONS and any server-initiated disconnect stop and wait for a manual reconnect;
 *          CHATBOT_DISABLED shows the unavailable state with the contact link.
 *        - The conversation id and the finished messages live in sessionStorage (one tab = one conversation).
 *        - Never send personal data from here: only the visitor's typed message and the conversation id.
 * @used-by shared/chatbot/ChatWidget
 */
import { io, type Socket } from "socket.io-client"
import { create } from "zustand"
import { API_ORIGIN } from "@/shared/api"

export const MAX_MESSAGE_LENGTH = 1000
const STORAGE_KEY = "mouneh.chat"
const KEPT_MESSAGES = 40

export type ChatRole = "user" | "bot"
/** sent: a question that was accepted · failed: a question whose reply did not come (can be resent) ·
 *  cut: the part of a reply that arrived before it broke off (shown faded, ignored). */
export type ChatMessageState = "sent" | "failed" | "streaming" | "done" | "cut"
export type ChatMessage = { id: string; role: ChatRole; text: string; state: ChatMessageState }
export type ChatStatus = "idle" | "connecting" | "online" | "offline" | "stopped" | "disabled"
export type ChatNotice = { code: string; message: string; tone: "info" | "warning" | "error" }
export type ChatRemaining = { minute: number; day: number }

type ChatErrorPayload = { code?: string; message?: string; retryAfterSeconds?: number }

type ChatState = {
  open: boolean
  status: ChatStatus
  messages: ChatMessage[]
  conversationId: string | null
  /** A reply is on its way (sent and not done or failed yet). */
  pending: boolean
  /** epoch ms until which sending is paused (rate limits, busy). */
  cooldownUntil: number
  notice: ChatNotice | null
  remaining: ChatRemaining | null
  /** Text handed back to the composer (INVALID_MESSAGE). */
  draft: { text: string; key: number } | null
  setOpen: (open: boolean) => void
  send: (text: string) => void
  retry: (id: string) => void
  reconnect: () => void
  reset: () => void
  dismissNotice: () => void
}

let socket: Socket | null = null
let nextId = 0
const newId = () => `${Date.now().toString(36)}-${(nextId += 1)}`

function socketOrigin(): string {
  const raw = import.meta.env.VITE_CHATBOT_SOCKET_URL?.trim()
  if (!raw) return API_ORIGIN
  try {
    return new URL(raw).origin
  } catch {
    return API_ORIGIN
  }
}

type Saved = { conversationId: string | null; messages: ChatMessage[] }

function load(): Saved {
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? "null") as Saved | null
    if (!saved || !Array.isArray(saved.messages)) return { conversationId: null, messages: [] }
    const conversationId = typeof saved.conversationId === "string" && /^[0-9a-f]{32}$/.test(saved.conversationId) ? saved.conversationId : null
    const messages = saved.messages
      .filter((m) => m && (m.role === "user" || m.role === "bot") && typeof m.text === "string")
      .map((m) => ({ id: newId(), role: m.role, text: m.text, state: m.role === "bot" ? "done" : "sent" }) as ChatMessage)
    return { conversationId, messages }
  } catch {
    return { conversationId: null, messages: [] }
  }
}

function save(conversationId: string | null, messages: ChatMessage[]) {
  try {
    const kept = messages.filter((m) => m.state === "done" || m.state === "sent").slice(-KEPT_MESSAGES)
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ conversationId, messages: kept.map(({ role, text }) => ({ role, text })) }))
  } catch {
    // Storage full or blocked: the chat still works for this page.
  }
}

const saved = load()

export const useChatStore = create<ChatState>()((set, get) => {
  /** The partial reply (if any) is kept faded as "cut" and the last question becomes «إعادة إرسال سؤالك». */
  const failReply = (notice: ChatNotice | null, cooldownSeconds?: number) => {
    const messages = get()
      .messages.filter((m) => m.state !== "streaming" || m.text.trim())
      .map((m) => (m.state === "streaming" ? { ...m, state: "cut" as const } : m))
    const lastUser = messages.findLastIndex((m) => m.role === "user")
    if (lastUser >= 0 && messages[lastUser].state === "sent" && get().pending) {
      messages[lastUser] = { ...messages[lastUser], state: "failed" }
    }
    set({
      messages,
      pending: false,
      notice,
      cooldownUntil: cooldownSeconds ? Date.now() + cooldownSeconds * 1000 : get().cooldownUntil,
    })
  }

  const onError = (payload: ChatErrorPayload) => {
    const code = payload?.code ?? "INTERNAL"
    const message = payload?.message ?? ""
    const wait = typeof payload?.retryAfterSeconds === "number" && payload.retryAfterSeconds > 0 ? payload.retryAfterSeconds : undefined
    switch (code) {
      case "RESPONSE_IN_PROGRESS":
        // The current reply keeps streaming; only say why the new one was refused.
        set({ notice: { code, message, tone: "info" } })
        return
      case "INVALID_MESSAGE": {
        const messages = get().messages.filter((m) => m.state !== "streaming")
        const lastUser = messages.findLastIndex((m) => m.role === "user")
        const text = lastUser >= 0 ? messages[lastUser].text : ""
        if (lastUser >= 0) messages.splice(lastUser, 1)
        set({ messages, pending: false, notice: { code, message, tone: "warning" }, draft: { text, key: Date.now() } })
        return
      }
      case "RATE_LIMITED_MINUTE":
      case "FLOOD_LIMITED":
      case "BUSY":
        failReply({ code, message, tone: "warning" }, wait ?? (code === "BUSY" ? 15 : 30))
        return
      case "RATE_LIMITED_DAY":
        failReply({ code, message, tone: "warning" }, wait ?? 3600)
        return
      case "TOO_MANY_CONNECTIONS":
        failReply({ code, message, tone: "error" })
        set({ status: "stopped" })
        return
      case "CHATBOT_DISABLED":
        failReply({ code, message, tone: "error" })
        set({ status: "disabled" })
        return
      default:
        // EMPTY_RESPONSE, INTERNAL and anything new: drop the partial text, allow a resend.
        failReply({ code, message, tone: "error" })
    }
  }

  const connect = () => {
    if (socket) {
      if (!socket.connected) {
        set({ status: "connecting" })
        socket.connect()
      }
      return
    }
    set({ status: "connecting" })
    socket = io(`${socketOrigin()}/chat`, {
      path: "/socket.io",
      transports: ["websocket", "polling"],
      tryAllTransports: true,
    })
    socket.on("connect", () => {
      const { status, notice } = get()
      if (status === "disabled") return
      // A connection notice (stopped / too many tabs) is over once we are back.
      set({ status: "online", notice: notice?.code === "TOO_MANY_CONNECTIONS" ? null : notice })
    })
    socket.on("connect_error", () => {
      if (get().status !== "stopped" && get().status !== "disabled") set({ status: "offline" })
    })
    socket.on("disconnect", (reason) => {
      if (get().pending) failReply({ code: "INTERRUPTED", message: "", tone: "info" })
      if (reason === "io client disconnect") return
      // The server closed it (too many connections, restart): reconnect only when the visitor asks.
      const stopped = reason === "io server disconnect"
      if (get().status !== "disabled") set({ status: stopped ? "stopped" : "offline" })
    })
    socket.on("chat:start", (payload: { conversationId?: string }) => {
      if (typeof payload?.conversationId === "string") set({ conversationId: payload.conversationId })
      if (!get().messages.some((m) => m.state === "streaming")) {
        set({ messages: [...get().messages, { id: newId(), role: "bot", text: "", state: "streaming" }] })
      }
    })
    socket.on("chat:token", (payload: { token?: string }) => {
      const token = typeof payload?.token === "string" ? payload.token : ""
      if (!token || !get().pending) return
      const messages = [...get().messages]
      const last = messages.length - 1
      if (last >= 0 && messages[last].state === "streaming") {
        messages[last] = { ...messages[last], text: messages[last].text + token }
      } else {
        messages.push({ id: newId(), role: "bot", text: token, state: "streaming" })
      }
      set({ messages })
    })
    socket.on("chat:done", (payload: { conversationId?: string; remaining?: ChatRemaining }) => {
      const conversationId = typeof payload?.conversationId === "string" ? payload.conversationId : get().conversationId
      const messages = get()
        .messages.filter((m) => !(m.state === "streaming" && !m.text.trim()))
        .map((m) => (m.state === "streaming" ? { ...m, state: "done" as const } : m))
      const remaining = payload?.remaining && typeof payload.remaining.day === "number" ? payload.remaining : get().remaining
      set({ messages, conversationId, remaining, pending: false })
      save(conversationId, messages)
    })
    socket.on("chat:error", onError)
  }

  const emit = (text: string) => {
    const { conversationId } = get()
    socket?.emit("chat:send", conversationId ? { message: text, conversationId } : { message: text })
  }

  return {
    open: false,
    status: "idle",
    messages: saved.messages,
    conversationId: saved.conversationId,
    pending: false,
    cooldownUntil: 0,
    notice: null,
    remaining: null,
    draft: null,

    setOpen: (open) => {
      set({ open })
      if (open) connect()
    },

    send: (raw) => {
      const text = raw.trim()
      const { status, pending, cooldownUntil } = get()
      if (!text || text.length > MAX_MESSAGE_LENGTH || pending || status !== "online" || cooldownUntil > Date.now()) return
      const messages = [...get().messages.filter((m) => m.state !== "cut"), { id: newId(), role: "user" as const, text, state: "sent" as const }]
      set({ messages, pending: true, notice: null })
      save(get().conversationId, messages)
      emit(text)
    },

    retry: (id) => {
      const failed = get().messages.find((m) => m.id === id && m.state === "failed")
      if (!failed) return
      const { status, pending, cooldownUntil } = get()
      if (pending || status !== "online" || cooldownUntil > Date.now()) return
      // The failed question moves to the end and goes again.
      const messages = [...get().messages.filter((m) => m.id !== id && m.state !== "cut"), { ...failed, state: "sent" as const }]
      set({ messages, pending: true, notice: null })
      emit(failed.text)
    },

    reconnect: () => {
      if (get().status === "disabled") set({ notice: null })
      if (socket?.connected) {
        set({ status: "online" })
        return
      }
      connect()
    },

    reset: () => {
      if (get().pending) return
      set({ messages: [], conversationId: null, notice: null })
      try {
        sessionStorage.removeItem(STORAGE_KEY)
      } catch {
        // ignore
      }
    },

    dismissNotice: () => set({ notice: null }),
  }
})
