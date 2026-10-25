
const navigation = [
  { label: "Chat Baru", icon: "＋" },
  { label: "Riwayat", icon: "◷" },
];

export default function ChatHistory({
  conversations,
  activeConversationId,
  onNewChat,
  onSelectConversation,
}) {
  return (
    <aside className="app-sidebar flex h-full w-[280px] shrink-0 flex-col border-r lg:w-[300px]">
      <div className="p-4 sm:p-5">
        <button
          type="button"
          onClick={onNewChat}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/15 transition hover:bg-blue-500"
        >
          <span className="text-lg">＋</span>
          Buat Percakapan
        </button>
      </div>

      <nav className="space-y-1 px-3">
        {navigation.map((item) => {
          const active =
            item.label === "Chat Baru"
              ? conversations.length === 0
              : false;

          return (
            <button
              key={item.label}
              type="button"
              onClick={() => {
                if (item.label === "Chat Baru") onNewChat();

                if (item.label === "Riwayat") {
                  document.getElementById("conversation-history")?.scrollIntoView({
                    behavior: "smooth",
                  });
                }
              }}
              className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                active
                  ? "bg-blue-500/10 text-blue-600 dark:text-blue-400"
                  : "text-[var(--text-secondary)] hover:bg-[var(--hover-bg)] hover:text-[var(--text-primary)]"
              }`}
            >
              <span className="w-5 text-center text-lg">{item.icon}</span>
              {item.label}
            </button>
          );
        })}
      </nav>

      <div className="mx-4 mt-5 border-t border-[var(--border-color)]" />

      <section id="conversation-history" className="min-h-0 flex-1 overflow-y-auto p-4">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
            Percakapan Terbaru
          </h2>
          <span className="rounded-md bg-[var(--surface-bg)] px-2 py-1 text-[10px] font-semibold text-[var(--text-muted)]">
            {conversations.length}
          </span>
        </div>

        {conversations.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[var(--border-color)] px-3 py-6 text-center">
            <div className="mb-2 text-2xl">💬</div>
            <p className="text-xs font-medium text-[var(--text-secondary)]">
              Belum ada percakapan
            </p>
            <p className="mt-1 text-[11px] leading-5 text-[var(--text-muted)]">
              Mulai diskusi tentang game pertamamu.
            </p>
          </div>
        ) : (
          <div className="space-y-1.5">
            {conversations.map((conversation) => (
              <button
                key={conversation.id}
                type="button"
                onClick={() => onSelectConversation(conversation.id)}
                className={`flex w-full items-start gap-3 rounded-xl border px-3 py-3 text-left transition ${
                  conversation.id === activeConversationId
                    ? "border-blue-500/25 bg-blue-500/10 text-blue-700 dark:text-blue-300"
                    : "border-transparent text-[var(--text-secondary)] hover:border-[var(--border-color)] hover:bg-[var(--hover-bg)]"
                }`}
              >
                <span className="mt-0.5 text-base">◈</span>

                <span className="min-w-0 flex-1">
                  <span className="block truncate text-xs font-semibold">
                    {conversation.title}
                  </span>
                  <span className="mt-1 block text-[11px] text-[var(--text-muted)]">
                    {conversation.messages.length} pesan
                  </span>
                </span>
              </button>
            ))}
          </div>
        )}
      </section>

      <div className="m-4 rounded-2xl border border-[var(--border-color)] bg-[var(--surface-bg)] p-4">
        <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10 text-xl">
          🕹️
        </div>

        <h3 className="text-sm font-bold text-[var(--text-primary)]">
          Punya ide game?
        </h3>

        <p className="mt-1 text-xs leading-5 text-[var(--text-secondary)]">
          Ubah ide kreatifmu menjadi konsep game yang bisa dikembangkan.
        </p>

        <button
          type="button"
          onClick={onNewChat}
          className="mt-4 w-full rounded-lg border border-[var(--border-color)] px-3 py-2.5 text-xs font-semibold text-[var(--text-primary)] transition hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400"
        >
          Mulai eksplorasi →
        </button>
      </div>
    </aside>
  );
}
