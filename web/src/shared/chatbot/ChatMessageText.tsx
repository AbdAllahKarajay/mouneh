/**
 * @component ChatMessageText
 * @feature chatbot (shared)
 * @purpose Shows a chat message as plain text with the little markdown a model writes: **bold** and «- » list lines.
 * @rules - Builds React text nodes only (no HTML from the server is ever injected).
 *        - Keeps new lines and spaces (whitespace-pre-wrap); each paragraph finds its own direction (unicode-bidi: plaintext),
 *          so Arabic stays RTL and an English line or a number keeps its order while tokens stream in.
 * @used-by shared/chatbot/ChatWidget
 */
import { Fragment } from "react"

const BULLET = /^\s*[-*•]\s+/

function inline(line: string, key: string) {
  const parts = line.split(/(\*\*[^*]+\*\*)/g)
  return parts.map((part, index) =>
    part.startsWith("**") && part.endsWith("**") && part.length > 4 ? (
      <strong key={`${key}-${index}`} className="font-bold">
        {part.slice(2, -2)}
      </strong>
    ) : (
      <Fragment key={`${key}-${index}`}>{part}</Fragment>
    ),
  )
}

export function ChatMessageText({ text }: { text: string }) {
  const lines = text.split("\n")
  return (
    <>
      {lines.map((line, index) => (
        <Fragment key={index}>
          {index > 0 && "\n"}
          {BULLET.test(line) ? (
            <>
              <span aria-hidden="true">• </span>
              {inline(line.replace(BULLET, ""), String(index))}
            </>
          ) : (
            inline(line, String(index))
          )}
        </Fragment>
      ))}
    </>
  )
}
