const MODES = ["General", "Coding", "Akademik", "Penulisan", "Brainstorming"];

function ThemeIcon({ isDark }) {
  if (isDark) {
    return (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2" />
        <path d="M12 20v2" />
        <path d="m4.93 4.93 1.41 1.41" />
        <path d="m17.66 17.66 1.41 1.41" />
        <path d="M2 12h2" />
        <path d="M20 12h2" />
        <path d="m6.34 17.66-1.41 1.41" />
        <path d="m19.07 4.93-1.41 1.41" />
      </svg>
    );
  }
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
    </svg>
  );
}

export default function ChatHeader({
  theme,
  onThemeChange,
  onBackToLanding,
  onToggleMobileSidebar,
  onOpenAiDraft,
  activeConversation = null,
  activeMode = "General",
  onModeChange,
  onTogglePin,
  onExport,
  canExport = false,
}) {
  const isDark = theme === "dark";

  return (
    <header className="app-header relative z-20 flex h-14 shrink-0 items-center justify-between gap-2 border-b px-3 sm:h-16 sm:px-6">
      <div className="flex min-w-0 items-center gap-2.5">
        <button
          type="button"
          onClick={onToggleMobileSidebar}
          aria-label="Buka daftar percakapan"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--border-color)] bg-[var(--card-bg)] text-[var(--text-secondary)] hover:bg-[var(--hover-bg)] md:hidden"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M4 7h16" />
            <path d="M4 12h16" />
            <path d="M4 17h16" />
          </svg>
        </button>

        <div className="inline-flex shrink-0 items-center rounded-xl border border-[var(--border-color)] bg-[var(--card-bg)] p-0.5">
          <span className="inline-flex items-center gap-1.5 rounded-[10px] bg-[var(--surface-bg)] px-2.5 py-1 text-xs font-semibold text-[var(--text-primary)]">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[var(--accent)] text-[10px] font-bold text-white">
              N
            </span>
            <span className="hidden sm:inline">Nopal-AI</span>
          </span>

          <select
            aria-label="Pilih mode asisten"
            value={activeMode}
            onChange={(e) => onModeChange?.(e.target.value)}
            className="bg-transparent py-1 pl-2 pr-1 text-xs font-medium text-[var(--text-secondary)] outline-none hover:text-[var(--text-primary)] cursor-pointer"
          >
            {MODES.map((mode) => (
              <option key={mode} value={mode} className="bg-[var(--card-bg)] text-[var(--text-primary)]">
                {mode}
              </option>
            ))}
          </select>
        </div>

        {activeConversation && (
          <div className="hidden min-w-0 items-center gap-1.5 lg:flex">
            <span className="truncate max-w-[240px] text-xs font-medium text-[var(--text-secondary)]">
              {activeConversation.title}
            </span>
            {onTogglePin && (
              <button
                type="button"
                onClick={onTogglePin}
                title={activeConversation.isPinned ? "Lepas sematan" : "Sematkan percakapan"}
                aria-label={activeConversation.isPinned ? "Lepas sematan percakapan" : "Sematkan percakapan"}
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[var(--border-color)] bg-[var(--card-bg)] transition-colors hover:border-[var(--accent)] ${
                  activeConversation.isPinned
                    ? "text-[var(--accent)]"
                    : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill={activeConversation.isPinned ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                </svg>
              </button>
            )}
          </div>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
        <button
          type="button"
          onClick={() => onThemeChange(isDark ? "light" : "dark")}
          aria-label={isDark ? "Ganti ke tema terang" : "Ganti ke tema gelap"}
          title={isDark ? "Tema terang" : "Tema gelap"}
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-color)] bg-[var(--card-bg)] text-[var(--text-secondary)] transition-colors hover:border-[var(--input-border)] hover:text-[var(--text-primary)]"
        >
          <ThemeIcon isDark={isDark} />
        </button>

        {onExport && (
          <button
            type="button"
            onClick={onExport}
            disabled={!canExport}
            title={canExport ? "Ekspor percakapan (.md)" : "Belum ada pesan untuk diekspor"}
            className="hidden h-9 items-center gap-1.5 rounded-xl border border-[var(--border-color)] bg-[var(--card-bg)] px-3 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--input-border)] hover:text-[var(--text-primary)] disabled:cursor-not-allowed disabled:opacity-45 sm:inline-flex"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" x2="12" y1="15" y2="3" />
            </svg>
            <span>Ekspor</span>
          </button>
        )}

        {onBackToLanding && (
          <button
            type="button"
            onClick={onBackToLanding}
            className="hidden h-9 items-center rounded-xl border border-[var(--border-color)] bg-[var(--card-bg)] px-3 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--input-border)] hover:text-[var(--text-primary)] sm:inline-flex"
          >
            Beranda
          </button>
        )}

        {onOpenAiDraft && (
          <button
            type="button"
            onClick={onOpenAiDraft}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[var(--accent)] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[var(--accent-hover)]"
          >
            <span className="hidden sm:inline">Buat Draf AI</span>
            <span className="sm:hidden">Draf AI</span>
          </button>
        )}
      </div>
    </header>
  );
}
