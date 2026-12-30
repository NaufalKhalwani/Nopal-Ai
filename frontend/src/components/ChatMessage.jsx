import { useState } from "react";
import MarkdownContent from "./MarkdownContent";

export default function ChatMessage({ message }) {
  const isUser = message.role === "user";
  const [copied, setCopied] = useState(false);

  const formattedTime = message.createdAt
    ? new Date(message.createdAt).toLocaleTimeString("id-ID", {
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <article
      className={`flex items-start gap-3 ${
        isUser ? "justify-end" : "justify-start"
      }`}
    >
      {!isUser && (
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-[11px] font-bold text-white">
          AI
        </div>
      )}

      <div
        className={`flex flex-col ${
          isUser ? "max-w-[82%] items-end" : "min-w-0 max-w-[90%] items-start"
        }`}
      >
        <div className="mb-1 flex items-center gap-2 px-1 text-[11px] text-[var(--text-muted)]">
          <span className="font-semibold text-[var(--text-secondary)]">
            {isUser ? "Anda" : "Nopal-AI"}
          </span>
          {formattedTime && <span>· {formattedTime}</span>}
          {!isUser && (
            <button
              type="button"
              onClick={handleCopy}
              className="ml-1 rounded-md px-1.5 py-0.5 text-[10px] font-medium text-[var(--text-muted)] hover:bg-[var(--surface-bg)] hover:text-[var(--text-primary)]"
            >
              {copied ? "Tersalin" : "Salin"}
            </button>
          )}
        </div>

        {isUser ? (
          <div className="whitespace-pre-wrap break-words rounded-2xl bg-[var(--accent)] px-4 py-3 text-sm leading-7 text-white">
            {message.content}
          </div>
        ) : (
          <div className="w-full break-words rounded-2xl border border-[var(--border-color)] bg-[var(--card-bg)] px-5 py-4">
            <MarkdownContent content={message.content} />
          </div>
        )}
      </div>

      {isUser && (
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--border-color)] bg-[var(--surface-bg)] text-[11px] font-semibold text-[var(--text-secondary)]">
          ME
        </div>
      )}
    </article>
  );
}
