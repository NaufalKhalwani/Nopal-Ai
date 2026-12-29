export default function ChatHeader({
  theme,
  onThemeChange,
  onBackToLanding,
  onToggleMobileSidebar,
  onOpenAiDraft,
  conversationCount = 0,
  isBackendConnected = true,
}) {
  const isDark = theme === "dark";

  return (
    <header className="app-header relative z-20 flex h-16 shrink-0 items-center justify-between border-b px-4 sm:px-6">
      <div className="flex min-w-0 items-center gap-2.5">
        <button
          type="button"
          onClick={onToggleMobileSidebar}
          aria-label="Buka daftar percakapan"
          className="flex h-8 w-8 items-center justify-center rounded-md border border-[var(--border-color)] bg-[var(--surface-bg)] text-xs text-[var(--text-secondary)] md:hidden"
        >
          ☰
        </button>

        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[var(--accent)] text-xs font-bold text-white">
          N
        </div>

        <div className="flex items-center gap-2.5">
          <h1 className="text-base font-bold tracking-tight">Nopal-AI</h1>
          <span className="hidden rounded border border-[var(--border-color)] bg-[var(--surface-bg)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-secondary)] sm:inline-block">
            {isBackendConnected
              ? `API Terhubung · ${conversationCount} sesi`
              : "API Terputus"}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {onOpenAiDraft && (
          <button
            type="button"
            onClick={onOpenAiDraft}
            className="rounded-md bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[var(--accent-hover)]"
          >
            Buat Draf AI
          </button>
        )}

        {onBackToLanding && (
          <button
            type="button"
            onClick={onBackToLanding}
            className="rounded-md border border-[var(--border-color)] bg-[var(--surface-bg)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            ← Beranda
          </button>
        )}

        <button
          type="button"
          onClick={() => onThemeChange(isDark ? "light" : "dark")}
          aria-label="Ganti tema tampilan"
          className="rounded-md border border-[var(--border-color)] bg-[var(--surface-bg)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
        >
          {isDark ? "Light" : "Dark"}
        </button>
      </div>
    </header>
  );
}
