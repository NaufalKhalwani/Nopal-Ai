import { useState } from "react";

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
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[var(--accent)] text-xs font-bold text-white">
          AI
        </div>
      )}

      <div
        className={`flex max-w-[86%] flex-col ${
          isUser ? "items-end" : "items-start"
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
              className="ml-1 rounded px-1.5 py-0.5 text-[10px] font-medium text-[var(--text-muted)] hover:bg-[var(--surface-bg)] hover:text-[var(--text-primary)]"
            >
              {copied ? "Tersalin" : "Salin"}
            </button>
          )}
        </div>

        <div
          className={`whitespace-pre-wrap break-words rounded-lg px-4 py-3 text-sm leading-7 ${
            isUser
              ? "bg-[var(--accent)] text-white"
              : "border border-[var(--border-color)] bg-[var(--card-bg)] text-[var(--text-primary)]"
          }`}
        >
          {message.content}
        </div>
      </div>

      {isUser && (
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[var(--border-color)] bg-[var(--surface-bg)] text-xs font-semibold text-[var(--text-secondary)]">
          ME
        </div>
      )}
    </article>
  );
}
