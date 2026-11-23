import { useState } from "react";

const MODES = ["General", "Coding", "Akademik", "Penulisan", "Brainstorming"];

export default function ChatHistory({
  conversations,
  activeConversationId,
  selectedMode = "General",
  onModeChange,
  onNewChat,
  onSelectConversation,
  onUpdateConversation,
  onDeleteConversation,
}) {
  const [newTitle, setNewTitle] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [filterMode, setFilterMode] = useState("Semua");
  const [editingId, setEditingId] = useState(null);
  const [editingTitle, setEditingTitle] = useState("");

  function handleCreateSubmit(event) {
    event.preventDefault();
    onNewChat(newTitle, selectedMode);
    setNewTitle("");
  }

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

  return (
    <aside className="app-sidebar flex h-full w-[300px] shrink-0 flex-col border-r lg:w-[320px]">
      <form onSubmit={handleCreateSubmit} className="space-y-2 p-4">
        <input
          type="text"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          placeholder="Judul diskusi baru (opsional)..."
          aria-label="Judul percakapan baru"
          className="w-full rounded-md border border-[var(--input-border)] bg-[var(--input-bg)] px-3 py-1.5 text-xs text-[var(--text-primary)] outline-none"
        />

        <div className="flex items-center gap-2">
          <select
            value={selectedMode}
            onChange={(e) => onModeChange?.(e.target.value)}
            aria-label="Pilih mode asisten"
            className="rounded-md border border-[var(--input-border)] bg-[var(--input-bg)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)] outline-none"
          >
            {MODES.map((mode) => (
              <option key={mode} value={mode}>
                {mode}
              </option>
            ))}
          </select>

          <button
            type="submit"
            className="flex flex-1 items-center justify-center gap-1 rounded-md bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[var(--accent-hover)]"
          >
            <span>＋</span>
            Sesi Baru
          </button>
        </div>
      </form>

      <div className="mx-4 border-t border-[var(--border-color)]" />

      <div className="space-y-2 px-4 pt-3">
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Cari riwayat sesi..."
          aria-label="Cari riwayat percakapan"
          className="w-full rounded-md border border-[var(--border-color)] bg-[var(--surface-bg)] px-3 py-1.5 text-xs text-[var(--text-primary)] outline-none"
        />

        <div className="flex flex-wrap gap-1">
          {["Semua", "Pinned", ...MODES].map((tab) => {
            const active = filterMode === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setFilterMode(tab)}
                className={`rounded px-2 py-0.5 text-[11px] font-medium ${
                  active
                    ? "bg-[var(--accent)] text-white"
                    : "bg-[var(--surface-bg)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                {tab === "Pinned" ? "Disematkan" : tab}
              </button>
            );
          })}
        </div>
      </div>

      <section
        id="conversation-history"
        className="min-h-0 flex-1 overflow-y-auto p-4"
      >
        <div className="mb-2.5 flex items-center justify-between">
          <h2 className="text-xs font-semibold text-[var(--text-secondary)]">
            Riwayat Sesi ({filteredConversations.length})
          </h2>
        </div>

        {filteredConversations.length === 0 ? (
          <div className="rounded-md border border-dashed border-[var(--border-color)] px-3 py-6 text-center">
            <p className="text-xs font-medium text-[var(--text-secondary)]">
              Tidak ada sesi percakapan
            </p>
            <p className="mt-1 text-[11px] text-[var(--text-muted)]">
              Buat sesi baru di atas atau ubah filter pencarian.
            </p>
          </div>
        ) : (
          <div className="space-y-1.5">
            {filteredConversations.map((conversation) => {
              const isActive = conversation.id === activeConversationId;
              const isEditing = editingId === conversation.id;
              const msgCount =
                conversation.messageCount ?? conversation.messages?.length ?? 0;

              return (
                <div
                  key={conversation.id}
                  className={`rounded-md border p-2.5 ${
                    isActive
                      ? "border-[var(--accent)] bg-[var(--surface-bg)] text-[var(--text-primary)]"
                      : "border-[var(--border-color)] bg-[var(--card-bg)] text-[var(--text-secondary)] hover:bg-[var(--hover-bg)]"
                  }`}
                >
                  {isEditing ? (
                    <div className="space-y-2">
                      <input
                        type="text"
                        value={editingTitle}
                        onChange={(e) => setEditingTitle(e.target.value)}
                        aria-label="Edit judul percakapan"
                        className="w-full rounded border border-[var(--accent)] bg-[var(--input-bg)] px-2 py-1 text-xs text-[var(--text-primary)] outline-none"
                      />
                      <div className="flex justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="rounded px-2 py-1 text-[11px] text-[var(--text-muted)] hover:bg-[var(--surface-bg)]"
                        >
                          Batal
                        </button>
                        <button
                          type="button"
                          onClick={() => saveEditing(conversation.id)}
                          className="rounded bg-[var(--accent)] px-2.5 py-1 text-[11px] font-semibold text-white"
                        >
                          Simpan
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-start gap-2">
                      <button
                        type="button"
                        onClick={() => onSelectConversation(conversation.id)}
                        className="min-w-0 flex-1 text-left"
                      >
                        <span className="flex items-center gap-1.5">
                          {conversation.isPinned && (
                            <span
                              className="text-xs text-[var(--text-primary)]"
                              title="Disematkan"
                            >
                              ★
                            </span>
                          )}
                          <span className="block truncate text-xs font-semibold text-[var(--text-primary)]">
                            {conversation.title}
                          </span>
                        </span>

                        <span className="mt-1 flex items-center gap-2 text-[11px] text-[var(--text-muted)]">
                          <span className="rounded border border-[var(--border-color)] bg-[var(--surface-bg)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--text-secondary)]">
                            {conversation.mode || "General"}
                          </span>
                          <span>{msgCount} pesan</span>
                        </span>
                      </button>

                      <div className="flex shrink-0 items-center gap-0.5">
                        <button
                          type="button"
                          title={
                            conversation.isPinned
                              ? "Lepas sematan"
                              : "Sematkan percakapan"
                          }
                          aria-label={`Pin ${conversation.title}`}
                          onClick={() =>
                            onUpdateConversation(conversation.id, {
                              isPinned: !conversation.isPinned,
                            })
                          }
                          className={`rounded p-1 text-xs hover:bg-[var(--surface-bg)] ${
                            conversation.isPinned
                              ? "text-[var(--text-primary)]"
                              : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                          }`}
                        >
                          ★
                        </button>
                        <button
                          type="button"
                          title="Ubah judul percakapan"
                          aria-label={`Ubah judul ${conversation.title}`}
                          onClick={() => startEditing(conversation)}
                          className="rounded p-1 text-xs text-[var(--text-muted)] hover:bg-[var(--surface-bg)] hover:text-[var(--text-primary)]"
                        >
                          ✎
                        </button>
                        <button
                          type="button"
                          title="Hapus percakapan"
                          aria-label={`Hapus ${conversation.title}`}
                          onClick={() => onDeleteConversation(conversation.id)}
                          className="rounded p-1 text-xs text-[var(--text-muted)] hover:bg-[var(--surface-bg)] hover:text-[var(--text-primary)]"
                        >
                          ✕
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
    </aside>
  );
}
