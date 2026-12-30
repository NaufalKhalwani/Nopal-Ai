import { useState } from "react";

function formatRelativeTime(isoString) {
  if (!isoString) return "";
  const diffMs = Date.now() - new Date(isoString).getTime();
  if (!Number.isFinite(diffMs) || diffMs < 60_000) return "Baru saja";
  const mins = Math.floor(diffMs / 60_000);
  if (mins < 60) return `${mins} mnt lalu`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} jam lalu`;
  const days = Math.floor(hours / 24);
  return `${days} hari lalu`;
}

function NavIcon({ name }) {
  const cls = "h-4 w-4 shrink-0";
  if (name === "all") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={cls} aria-hidden="true">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      </svg>
    );
  }
  if (name === "pinned") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={cls} aria-hidden="true">
        <path d="m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
      </svg>
    );
  }
  if (name === "coding") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={cls} aria-hidden="true">
        <polyline points="16 18 22 12 16 6" />
        <polyline points="8 6 2 12 8 18" />
      </svg>
    );
  }
  if (name === "akademik") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={cls} aria-hidden="true">
        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
        <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={cls} aria-hidden="true">
      <path d="M12 3v4" />
      <path d="M12 17v4" />
      <path d="M3 12h4" />
      <path d="M17 12h4" />
      <path d="m18.36 5.64-2.83 2.83" />
      <path d="m8.46 15.54-2.82 2.82" />
      <path d="m5.64 5.64 2.82 2.82" />
      <path d="m15.54 15.54 2.82 2.82" />
    </svg>
  );
}

export default function ChatHistory({
  conversations,
  activeConversationId,
  onNewChat,
  onSelectConversation,
  onUpdateConversation,
  onDeleteConversation,
  onOpenAiDraft,
  onBackToLanding,
  onCloseMobile,
  isBackendConnected = true,
  authUsername = "",
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterMode, setFilterMode] = useState("Semua");
  const [editingId, setEditingId] = useState(null);
  const [editingTitle, setEditingTitle] = useState("");

  function startEditing(conversation) {
    setEditingId(conversation.id);
    setEditingTitle(conversation.title);
  }

  async function saveEditing(id) {
    const trimmed = editingTitle.trim();
    if (!trimmed) return;
    const updated = await onUpdateConversation(id, { title: trimmed });
    if (updated) {
      setEditingId(null);
      setEditingTitle("");
    }
  }

  const pinnedCount = conversations.filter((item) => item.isPinned).length;
  const filteredConversations = conversations.filter((item) => {
    const matchesSearch = item.title
      .toLowerCase()
      .includes(searchQuery.trim().toLowerCase());
    const matchesMode =
      filterMode === "Semua"
        ? true
        : filterMode === "Pinned"
        ? Boolean(item.isPinned)
        : item.mode === filterMode;
    return matchesSearch && matchesMode;
  });

  const navItems = [
    { key: "Semua", label: "Semua Obrolan", icon: "all", count: conversations.length },
    { key: "Pinned", label: "Disematkan", icon: "pinned", count: pinnedCount },
    { key: "Coding", label: "Mode Coding", icon: "coding" },
    { key: "Akademik", label: "Mode Akademik", icon: "akademik" },
  ];

  const profileInitial = (authUsername?.trim()?.[0] || "N").toUpperCase();

  return (
    <aside className="app-sidebar flex h-full w-[276px] shrink-0 flex-col border-r lg:w-[288px]">
      <div className="flex items-center justify-between px-4 pb-3 pt-4">
        <button
          type="button"
          onClick={onBackToLanding}
          className="group flex items-center gap-2.5 text-left focus:outline-none"
          aria-label="Kembali ke beranda Nopal-AI"
        >
          <svg
            width="32"
            height="32"
            viewBox="0 0 36 36"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="shrink-0 transition-transform duration-200 group-hover:scale-105"
            aria-hidden="true"
          >
            <rect width="36" height="36" rx="9" fill="var(--accent)" />
            <path
              d="M10.5 26V10H14.2L21.8 20.6V10H25.5V26H21.8L14.2 15.4V26H10.5Z"
              fill="#FFFFFF"
            />
            <circle cx="27.2" cy="8.8" r="2.2" fill="#93C5FD" />
          </svg>
          <div>
            <span className="block font-display text-base font-bold leading-tight tracking-tight text-[var(--text-primary)]">
              Nopal<span className="text-[var(--accent)]">.ai</span>
            </span>
            <span className="block text-[11px] text-[var(--text-muted)]">
              Asisten AI Harian
            </span>
          </div>
        </button>

        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Tutup sidebar"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-color)] text-[var(--text-secondary)] hover:bg-[var(--hover-bg)] md:hidden"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          </button>
        )}
      </div>

      <div className="space-y-3 px-4 pb-3">
        <button
          type="button"
          onClick={() => onNewChat?.()}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[var(--accent-hover)]"
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
            <path d="M12 5v14" />
            <path d="M5 12h14" />
          </svg>
          <span>Obrolan Baru</span>
        </button>

        <div className="relative flex items-center">
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="pointer-events-none absolute left-3 text-[var(--text-muted)]"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari percakapan..."
            aria-label="Cari riwayat percakapan"
            className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--surface-bg)] py-2 pl-9 pr-8 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none focus:border-[var(--accent)]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Hapus pencarian"
              className="absolute right-2.5 flex h-5 w-5 items-center justify-center rounded-md text-[var(--text-muted)] hover:bg-[var(--hover-bg)] hover:text-[var(--text-primary)]"
            >
              ×
            </button>
          )}
        </div>
      </div>

      <nav aria-label="Filter percakapan" className="space-y-0.5 px-3 pb-3">
        {navItems.map((item) => {
          const active = filterMode === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setFilterMode(item.key)}
              className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-medium transition-colors ${
                active
                  ? "bg-[var(--surface-bg)] text-[var(--text-primary)] font-semibold"
                  : "text-[var(--text-secondary)] hover:bg-[var(--hover-bg)] hover:text-[var(--text-primary)]"
              }`}
            >
              <span className="flex items-center gap-2.5">
                <span className={active ? "text-[var(--accent)]" : "text-[var(--text-muted)]"}>
                  <NavIcon name={item.icon} />
                </span>
                <span>{item.label}</span>
              </span>
              {item.count !== undefined && (
                <span className="rounded-md bg-[var(--card-bg)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--text-muted)] border border-[var(--border-color)]">
                  {item.count}
                </span>
              )}
            </button>
          );
        })}

        {onOpenAiDraft && (
          <button
            type="button"
            onClick={onOpenAiDraft}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[var(--accent)] transition-colors hover:bg-[var(--hover-bg)]"
          >
            <NavIcon name="draft" />
            <span>Buat Draf AI</span>
          </button>
        )}
      </nav>

      <div className="mx-4 border-t border-[var(--border-color)]" />

      <section
        id="conversation-history"
        className="min-h-0 flex-1 overflow-y-auto px-3 py-3"
      >
        <div className="mb-2 flex items-center justify-between px-1.5">
          <h2 className="text-[11px] font-semibold text-[var(--text-muted)]">
            Percakapan Terbaru
          </h2>
          {(filterMode !== "Semua" || searchQuery) && (
            <button
              type="button"
              onClick={() => {
                setFilterMode("Semua");
                setSearchQuery("");
              }}
              className="text-[11px] font-semibold text-[var(--accent)] hover:underline"
            >
              Lihat semua
            </button>
          )}
        </div>

        {filteredConversations.length === 0 ? (
          <div className="mx-1 rounded-xl border border-dashed border-[var(--border-color)] px-3 py-6 text-center">
            <p className="text-xs font-medium text-[var(--text-secondary)]">
              Belum ada percakapan
            </p>
            <p className="mt-1 text-[11px] text-[var(--text-muted)]">
              Klik Obrolan Baru atau ubah filter pencarian.
            </p>
          </div>
        ) : (
          <div className="space-y-1">
            {filteredConversations.map((conversation) => {
              const isActive = conversation.id === activeConversationId;
              const isEditing = editingId === conversation.id;
              const relTime = formatRelativeTime(
                conversation.updatedAt || conversation.createdAt
              );

              return (
                <div
                  key={conversation.id}
                  className={`group rounded-xl px-2 py-2 transition-colors ${
                    isActive
                      ? "bg-[var(--surface-bg)] text-[var(--text-primary)]"
                      : "hover:bg-[var(--hover-bg)]"
                  }`}
                >
                  {isEditing ? (
                    <div className="space-y-2 px-1">
                      <input
                        type="text"
                        value={editingTitle}
                        onChange={(e) => setEditingTitle(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") saveEditing(conversation.id);
                          if (e.key === "Escape") setEditingId(null);
                        }}
                        aria-label="Edit judul percakapan"
                        className="w-full rounded-lg border border-[var(--accent)] bg-[var(--input-bg)] px-2.5 py-1.5 text-xs text-[var(--text-primary)] outline-none"
                      />
                      <div className="flex justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="rounded-lg px-2.5 py-1 text-[11px] text-[var(--text-muted)] hover:bg-[var(--card-bg)]"
                        >
                          Batal
                        </button>
                        <button
                          type="button"
                          onClick={() => saveEditing(conversation.id)}
                          className="rounded-lg bg-[var(--accent)] px-2.5 py-1 text-[11px] font-semibold text-white"
                        >
                          Simpan
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onSelectConversation(conversation.id)}
                        className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                      >
                        <span
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${
                            isActive
                              ? "border-blue-600/40 dark:border-blue-500/40 bg-[var(--card-bg)] text-[var(--accent)]"
                              : "border-[var(--border-color)] bg-[var(--card-bg)] text-[var(--text-muted)]"
                          }`}
                        >
                          <NavIcon name={conversation.isPinned ? "pinned" : "all"} />
                        </span>

                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-xs font-semibold text-[var(--text-primary)]">
                            {conversation.title}
                          </span>
                          <span className="mt-0.5 block truncate text-[11px] text-[var(--text-muted)]">
                            {conversation.mode || "General"}
                            {relTime ? ` · ${relTime}` : ""}
                          </span>
                        </span>
                      </button>

                      <div
                        className={`flex shrink-0 items-center gap-0.5 transition-opacity ${
                          isActive
                            ? "opacity-100"
                            : "opacity-0 group-hover:opacity-100 focus-within:opacity-100"
                        }`}
                      >
                        <button
                          type="button"
                          title={conversation.isPinned ? "Lepas sematan" : "Sematkan"}
                          aria-label={`Pin ${conversation.title}`}
                          onClick={() =>
                            onUpdateConversation(conversation.id, {
                              isPinned: !conversation.isPinned,
                            })
                          }
                          className={`flex h-6 w-6 items-center justify-center rounded-md hover:bg-[var(--card-bg)] ${
                            conversation.isPinned
                              ? "text-[var(--accent)]"
                              : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                          }`}
                        >
                          <svg width="13" height="13" viewBox="0 0 24 24" fill={conversation.isPinned ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                          </svg>
                        </button>
                        <button
                          type="button"
                          title="Ubah judul"
                          aria-label={`Ubah judul ${conversation.title}`}
                          onClick={() => startEditing(conversation)}
                          className="flex h-6 w-6 items-center justify-center rounded-md text-[var(--text-muted)] hover:bg-[var(--card-bg)] hover:text-[var(--text-primary)]"
                        >
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
                          </svg>
                        </button>
                        <button
                          type="button"
                          title="Hapus percakapan"
                          aria-label={`Hapus ${conversation.title}`}
                          onClick={() => onDeleteConversation(conversation.id)}
                          className="flex h-6 w-6 items-center justify-center rounded-md text-[var(--text-muted)] hover:bg-[var(--card-bg)] hover:text-red-500"
                        >
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M3 6h18" />
                            <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                            <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      <div className="border-t border-[var(--border-color)] p-3">
        <button
          type="button"
          onClick={onOpenAiDraft}
          className="flex w-full items-center gap-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--card-bg)] p-2.5 text-left transition-colors hover:border-[var(--accent)]"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-xs font-bold text-white">
            {profileInitial}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-xs font-semibold text-[var(--text-primary)]">
              {authUsername || "Workspace Nopal-AI"}
            </span>
            <span className="flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  isBackendConnected ? "bg-emerald-500" : "bg-red-500"
                }`}
              />
              <span className="truncate">
                {isBackendConnected
                  ? `API Terhubung · ${conversations.length} sesi`
                  : "API Terputus"}
              </span>
            </span>
          </span>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 text-[var(--text-muted)]" aria-hidden="true">
            <path d="m9 18 6-6-6-6" />
          </svg>
        </button>
      </div>
    </aside>
  );
}
