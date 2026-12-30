import { useState } from "react";

const QUICK_MODES = [
  { key: "Coding", label: "Coding" },
  { key: "Akademik", label: "Akademik" },
  { key: "Penulisan", label: "Penulisan" },
  { key: "Brainstorming", label: "Ide" },
];

export default function ChatInput({
  onSend,
  disabled = false,
  activeMode = "General",
  onModeChange,
  onOpenAiDraft,
  variant = "docked",
}) {
  const [input, setInput] = useState("");
  const isCentered = variant === "centered";

  function handleSubmit(event) {
    event.preventDefault();
    const question = input.trim();
    if (!question || disabled) return;
    onSend(question);
    setInput("");
  }

  function handleKeyDown(event) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      event.currentTarget.form?.requestSubmit();
    }
  }

  const formCard = (
    <form
      onSubmit={handleSubmit}
      className={isCentered ? "w-full" : "mx-auto max-w-[780px]"}
    >
      <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--card-bg)] p-2.5 shadow-[0_6px_24px_rgba(15,23,42,0.06)] transition-colors focus-within:border-[var(--accent)] dark:shadow-[0_8px_28px_rgba(0,0,0,0.28)]">
        <textarea
          rows={isCentered ? 2 : 1}
          value={input}
          onChange={(event) => setInput(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Tanyakan apa saja ke Nopal-AI..."
          aria-label="Tulis pesan untuk Nopal-AI"
          disabled={disabled}
          className={`w-full resize-none bg-transparent px-2.5 py-1.5 text-sm leading-6 text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)] disabled:cursor-not-allowed disabled:opacity-60 ${
            isCentered ? "min-h-[60px] max-h-40" : "min-h-[42px] max-h-36"
          }`}
        />

        <div className="mt-1.5 flex items-center justify-between gap-2 px-1 pt-1">
          <div className="flex min-w-0 items-center gap-1.5 overflow-x-auto pb-0.5">
            {onOpenAiDraft && (
              <button
                type="button"
                onClick={onOpenAiDraft}
                title="Buat draf percakapan dengan AI"
                aria-label="Buat draf percakapan dengan AI"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--border-color)] bg-[var(--surface-bg)] text-[var(--text-secondary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                  <path d="M12 5v14" />
                  <path d="M5 12h14" />
                </svg>
              </button>
            )}

            {QUICK_MODES.map((item) => {
              const selected = activeMode === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() =>
                    onModeChange?.(selected ? "General" : item.key)
                  }
                  className={`shrink-0 rounded-full border px-3 py-1 text-[11px] font-medium transition-colors ${
                    selected
                      ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                      : "border-[var(--border-color)] bg-[var(--surface-bg)] text-[var(--text-secondary)] hover:border-[var(--input-border)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <button
            type="submit"
            disabled={disabled || !input.trim()}
            aria-label="Kirim pertanyaan"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-white transition-colors hover:bg-[var(--accent-hover)] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m22 2-7 20-4-9-9-4Z" />
              <path d="M22 2 11 13" />
            </svg>
          </button>
        </div>
      </div>
    </form>
  );

  if (isCentered) {
    return formCard;
  }

  return (
    <footer className="chat-footer shrink-0 border-t border-[var(--border-color)] px-4 pb-4 pt-3 sm:px-6">
      {formCard}
      <p className="mx-auto mt-2 max-w-[780px] text-center text-[11px] text-[var(--text-muted)]">
        Enter untuk kirim · Shift + Enter untuk baris baru · Mode aktif: {activeMode}
      </p>
    </footer>
  );
}
