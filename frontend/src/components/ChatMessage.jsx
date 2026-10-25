
export default function ChatMessage({ message }) {
  const isUser = message.role === "user";

  return (
    <article
      className={`flex items-start gap-3 sm:gap-4 ${
        isUser ? "justify-end" : "justify-start"
      }`}
    >
      {!isUser && (
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-xl text-white shadow-lg shadow-blue-600/15">
          ✦
        </div>
      )}

      <div
        className={`flex max-w-[88%] flex-col ${
          isUser ? "items-end" : "items-start"
        }`}
      >
        <span className="mb-2 px-1 text-xs font-semibold text-[var(--text-secondary)]">
          {isUser ? "You" : "Nopal-AI"}
        </span>

        <div
          className={`whitespace-pre-wrap break-words rounded-2xl px-4 py-3.5 text-sm leading-7 sm:px-5 ${
            isUser
              ? "rounded-br-md bg-blue-600 text-white"
              : "rounded-bl-md border border-[var(--border-color)] bg-[var(--card-bg)] text-[var(--text-primary)]"
          }`}
        >
          {message.content}
        </div>
      </div>

      {isUser && (
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-blue-500/20 bg-blue-500/10 text-lg">
          🎮
        </div>
      )}
    </article>
  );
}
