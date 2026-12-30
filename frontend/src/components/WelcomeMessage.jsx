import ChatInput from "./ChatInput";

const SUGGESTIONS = [
  {
    mode: "Penulisan",
    title: "Tulis & Rapikan",
    description: "Susun laporan, README, email, atau esai yang jelas dan rapi.",
    prompt:
      "Bantu saya menyusun kerangka dokumentasi README proyek fullstack yang jelas dan langsung ke inti.",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
      </svg>
    ),
    iconClass: "bg-sky-500/12 text-sky-600 dark:bg-sky-400/15 dark:text-sky-300",
  },
  {
    mode: "Akademik",
    title: "Pahami Materi",
    description: "Ringkas konsep kuliah, algoritma, dan contoh studi kasus.",
    prompt:
      "Jelaskan konsep arsitektur MVC dan Dependency Injection secara ringkas beserta contoh penerapannya.",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 3v18h18" />
        <path d="m19 9-5 5-4-4-3 3" />
      </svg>
    ),
    iconClass: "bg-indigo-500/12 text-indigo-600 dark:bg-indigo-400/15 dark:text-indigo-300",
  },
  {
    mode: "Brainstorming",
    title: "Eksplorasi Ide",
    description: "Ubah ide mentah menjadi rencana fitur dan langkah kerja nyata.",
    prompt:
      "Bantu saya memetakan ide aplikasi web produktivitas mahasiswa beserta daftar fitur MVP yang realistis.",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5" />
        <path d="M9 18h6" />
        <path d="M10 22h4" />
      </svg>
    ),
    iconClass: "bg-amber-500/12 text-amber-600 dark:bg-amber-400/15 dark:text-amber-300",
  },
  {
    mode: "Coding",
    title: "Ngoding & Debug",
    description: "Rancang API, bedah error, dan rapikan struktur kode Anda.",
    prompt:
      "Bantu saya merancang struktur modul backend NestJS yang rapi beserta validasi DTO dan penanganan error-nya.",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <polyline points="16 18 22 12 16 6" />
        <polyline points="8 6 2 12 8 18" />
      </svg>
    ),
    iconClass: "bg-blue-500/12 text-blue-600 dark:bg-blue-400/15 dark:text-blue-300",
  },
];

export default function WelcomeMessage({
  onSelect,
  onSend,
  activeMode = "General",
  onModeChange,
  onOpenAiDraft,
  disabled = false,
  authUsername = "",
}) {
  const greetingName = authUsername?.trim();

  return (
    <section className="workspace-ambient flex min-h-0 flex-1 flex-col overflow-y-auto px-4 py-8 sm:px-8 sm:py-10">
      <div className="mx-auto flex w-full max-w-[740px] flex-1 flex-col items-center justify-center">
        <div className="rb-float nopal-orb mb-6 h-16 w-16 sm:h-20 sm:w-20" aria-hidden="true" />

        <div className="mb-7 text-center">
          <h2 className="font-display text-3xl font-bold tracking-[-0.03em] text-[var(--text-primary)] sm:text-4xl">
            Halo,{" "}
            <span className="text-[var(--accent)]">
              {greetingName || "siap mulai?"}
            </span>
          </h2>
          <p className="mt-1 font-display text-xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-2xl">
            Apa yang ingin kita bahas hari ini?
          </p>
          <p className="mx-auto mt-2.5 max-w-md text-xs leading-5 text-[var(--text-secondary)] sm:text-sm sm:leading-6">
            Tanyakan apa saja, bedah kode, pahami materi, atau susun draf tulisan
            langsung bersama Nopal-AI.
          </p>
        </div>

        <div className="w-full">
          <ChatInput
            variant="centered"
            onSend={onSend}
            disabled={disabled}
            activeMode={activeMode}
            onModeChange={onModeChange}
            onOpenAiDraft={onOpenAiDraft}
          />
        </div>

        <div className="mt-5 grid w-full gap-3 sm:grid-cols-2">
          {SUGGESTIONS.map((item) => (
            <button
              key={item.title}
              type="button"
              disabled={disabled}
              onClick={() => onSelect(item.prompt, item.mode)}
              className="group flex items-center gap-3.5 rounded-2xl border border-[var(--border-color)] bg-[var(--card-bg)] p-4 text-left transition-colors hover:border-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${item.iconClass}`}
              >
                {item.icon}
              </span>

              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-[var(--text-primary)]">
                  {item.title}
                </span>
                <span className="mt-0.5 block text-xs leading-5 text-[var(--text-secondary)]">
                  {item.description}
                </span>
              </span>

              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="shrink-0 text-[var(--text-muted)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--accent)]"
                aria-hidden="true"
              >
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
              </svg>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
