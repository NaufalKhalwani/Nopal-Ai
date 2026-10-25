
import { useState } from "react";

export default function ChatInput({ onSend, disabled = false }) {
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
    <footer className="chat-footer shrink-0 border-t border-[var(--border-color)] px-4 pb-4 pt-4 sm:px-8 sm:pb-5">
      <form onSubmit={handleSubmit} className="mx-auto max-w-[880px]">
        <div className="flex items-end gap-2 rounded-2xl border border-[var(--input-border)] bg-[var(--input-bg)] p-2.5 transition focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-500/10 sm:p-3">
          <textarea
            rows={1}
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Describe your game idea..."
            aria-label="Tulis pertanyaan tentang pengembangan game"
            disabled={disabled}
            className="max-h-36 min-h-[46px] min-w-0 flex-1 resize-y bg-transparent px-3 py-3 text-sm leading-6 text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)] disabled:cursor-not-allowed disabled:opacity-60"
          />

          <button
            type="submit"
            disabled={disabled || !input.trim()}
            aria-label="Kirim pertanyaan"
            className="mb-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-lg shadow-blue-600/15 transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5"
            >
              <path d="m22 2-7 20-4-9-9-4Z" />
              <path d="M22 2 11 13" />
            </svg>
          </button>
        </div>

        <p className="mt-3 text-center text-[10px] leading-5 text-[var(--text-muted)] sm:text-[11px]">
          Nopal-AI is your game development assistant. Verify important information before using it.
        </p>
      </form>
    </footer>
  );
}
