import { useState } from "react";

export default function ChatInput({
  onSend,
  disabled = false,
  activeMode = "General",
}) {
  const [input, setInput] = useState("");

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

  return (
    <footer className="chat-footer shrink-0 border-t border-[var(--border-color)] px-4 pb-4 pt-3 sm:px-8">
      <form onSubmit={handleSubmit} className="mx-auto max-w-[840px]">
        <div className="rounded-lg border border-[var(--input-border)] bg-[var(--input-bg)] p-2">
          <textarea
            rows={1}
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={`Tulis pertanyaan (Mode ${activeMode})...`}
            aria-label="Tulis pesan untuk Nopal-AI"
            disabled={disabled}
            className="max-h-36 min-h-[40px] w-full resize-y bg-transparent px-2 py-1.5 text-sm leading-6 text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)] disabled:cursor-not-allowed disabled:opacity-60"
          />

          <div className="mt-1 flex items-center justify-between border-t border-[var(--border-color)] px-2 pt-2">
            <div className="flex items-center gap-2 text-[11px] text-[var(--text-muted)]">
              <span className="rounded border border-[var(--border-color)] bg-[var(--surface-bg)] px-2 py-0.5 font-medium text-[var(--text-secondary)]">
                Mode: {activeMode}
              </span>
              <span className="hidden sm:inline">
                Enter kirim · Shift + Enter baris baru
              </span>
            </div>

            <button
              type="submit"
              disabled={disabled || !input.trim()}
              aria-label="Kirim pertanyaan"
              className="rounded-md bg-[var(--accent)] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[var(--accent-hover)] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Kirim →
            </button>
          </div>
        </div>
      </form>
    </footer>
  );
}
