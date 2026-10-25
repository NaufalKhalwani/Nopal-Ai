
function BrandLogo() {
  return (
    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-lg shadow-blue-600/20">
      <svg viewBox="0 0 40 40" className="h-8 w-8" fill="none">
        <path d="M20 2 38 20 20 38 2 20 20 2Z" fill="currentColor" />
        <path d="M15 15h10v10H15z" fill="#2563eb" transform="rotate(45 20 20)" />
      </svg>
    </div>
  );
}

function ThemeButton({ active, onClick, label, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-pressed={active}
      className={`flex h-9 w-9 items-center justify-center rounded-lg transition ${
        active
          ? "bg-blue-600 text-white shadow-sm"
          : "text-[var(--text-muted)] hover:bg-[var(--hover-bg)] hover:text-[var(--text-primary)]"
      }`}
    >
      {children}
    </button>
  );
}

export default function ChatHeader({ theme, onThemeChange }) {
  const isDark = theme === "dark";

  return (
    <header className="app-header relative z-20 flex h-[76px] shrink-0 items-center justify-between border-b px-4 sm:h-[84px] sm:px-7">
      <div className="flex min-w-0 items-center gap-3">
        <BrandLogo />

        <div>
          <h1 className="text-xl font-extrabold tracking-tight sm:text-2xl">
            Nopal<span className="text-blue-500">-AI</span>
          </h1>
          <p className="text-[11px] font-medium tracking-wide text-[var(--text-muted)] sm:text-xs">
            YOUR GAME DEVELOPMENT PARTNER
          </p>
        </div>
      </div>

    

      <div className="flex items-center gap-3 sm:gap-4">
        <div className="flex items-center gap-1 rounded-xl border border-[var(--border-color)] bg-[var(--surface-bg)] p-1">
          <ThemeButton
            active={!isDark}
            onClick={() => onThemeChange("light")}
            label="Aktifkan light mode"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" />
            </svg>
          </ThemeButton>

          <ThemeButton
            active={isDark}
            onClick={() => onThemeChange("dark")}
            label="Aktifkan dark mode"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
              <path d="M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13Z" />
            </svg>
          </ThemeButton>
        </div>

        <div className="flex h-10 w-10 items-center justify-center rounded-full border border-blue-500/30 bg-blue-500/10 text-lg">
          🎮
        </div>
      </div>
    </header>
  );
}
