const MODE_CARDS = [
  {
    mode: "Coding",
    title: "Arsitektur & Debugging Kode",
    summary:
      "Bedah struktur modul, perbaiki bug React/NestJS, dan susun kontrak validasi DTO maupun penanganan exception.",
    examplePrompt:
      "Bantu saya merancang struktur modul backend NestJS yang rapi beserta validasi DTO dan penanganan error-nya.",
  },
  {
    mode: "Akademik",
    title: "Pendalaman Materi Kuliah",
    summary:
      "Uraikan konsep algoritma, basis data, dan rekayasa perangkat lunak menjadi penjelasan terstruktur yang siap dipelajari.",
    examplePrompt:
      "Jelaskan konsep arsitektur MVC dan Dependency Injection secara ringkas beserta contoh penerapannya.",
  },
  {
    mode: "Penulisan",
    title: "Penulisan Teknis & Laporan",
    summary:
      "Susun README repositori, dokumentasi endpoint REST API, laporan praktikum, atau ringkasan proyek dengan bahasa yang lugas.",
    examplePrompt:
      "Bantu saya menyusun kerangka dokumentasi README proyek fullstack yang jelas dan langsung ke inti.",
  },
  {
    mode: "Brainstorming",
    title: "Perencanaan Produk & MVP",
    summary:
      "Petakan masalah pengguna, tentukan ruang lingkup fitur minimum (MVP), dan susun tahapan eksekusi proyek.",
    examplePrompt:
      "Bantu saya memetakan ide aplikasi web produktivitas mahasiswa beserta daftar fitur MVP yang realistis.",
  },
];

const ENDPOINTS = [
  {
    method: "GET /conversations",
    detail: "Memuat seluruh sesi diskusi terurut berdasarkan pin dan waktu pembaruan.",
  },
  {
    method: "POST /conversations",
    detail: "Membuat sesi baru dengan validasi DTO dan pengecekan judul duplikat.",
  },
  {
    method: "PATCH /conversations/:id",
    detail: "Mengirim pesan baru, mengubah judul, mengganti mode, atau menyematkan sesi.",
  },
  {
    method: "DELETE /conversations/:id",
    detail: "Menghapus sesi dari memori disertai pemeriksaan NotFoundException.",
  },
];

export default function LandingPage({
  theme,
  onThemeChange,
  onEnterWorkspace,
  onStartWithMode,
  onStartWithPrompt,
  conversationCount = 0,
}) {
  const isDark = theme === "dark";

  return (
    <div className="min-h-dvh bg-[var(--page-bg)] text-[var(--text-primary)]">
      <header className="sticky top-0 z-30 border-b border-[var(--border-color)] bg-[var(--header-bg)]">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-[var(--accent)] text-xs font-bold text-white">
              N
            </div>
            <span className="text-base font-bold tracking-tight">Nopal-AI</span>
            <span className="hidden rounded border border-[var(--border-color)] bg-[var(--surface-bg)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-secondary)] sm:inline-block">
              React 19 + NestJS 11
            </span>
          </div>

          <nav className="hidden items-center gap-6 text-xs font-medium text-[var(--text-secondary)] md:flex">
            <a href="#modes" className="hover:text-[var(--text-primary)]">
              Mode Kerja
            </a>
            <a href="#architecture" className="hover:text-[var(--text-primary)]">
              Endpoint MVC
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onThemeChange(isDark ? "light" : "dark")}
              aria-label="Ganti tema tampilan"
              className="rounded-md border border-[var(--border-color)] bg-[var(--surface-bg)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              {isDark ? "Light" : "Dark"}
            </button>

            <button
              type="button"
              onClick={onEnterWorkspace}
              className="rounded-md bg-[var(--accent)] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[var(--accent-hover)]"
            >
              Buka Workspace
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-8 sm:py-16">
        <section className="grid items-start gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded border border-[var(--border-color)] bg-[var(--card-bg)] px-2.5 py-1 text-xs text-[var(--text-secondary)]">
              <span>Multi-Mode Workspace</span>
              {conversationCount > 0 && (
                <span className="text-[var(--text-muted)]">
                  · {conversationCount} sesi aktif di memori
                </span>
              )}
            </div>

            <h1 className="mt-4 text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-5xl">
              Asisten AI untuk kerja teknis.
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-7 text-[var(--text-secondary)] sm:text-base">
              Pisahkan diskusi koding, riset materi kuliah, penulisan laporan,
              dan perencanaan proyek ke dalam sesi terstruktur. Setiap percakapan
              dikelola langsung oleh backend NestJS berarsitektur MVC.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onEnterWorkspace}
                className="rounded-md bg-[var(--accent)] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[var(--accent-hover)] sm:text-sm"
              >
                Masuk ke Workspace →
              </button>

              <a
                href="#modes"
                className="rounded-md border border-[var(--border-color)] bg-[var(--card-bg)] px-4 py-2.5 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--hover-bg)] sm:text-sm"
              >
                Pilih Mode Diskusi
              </a>
            </div>

            <div className="mt-8 border-t border-[var(--border-color)] pt-5">
              <p className="mb-2.5 text-xs font-medium text-[var(--text-muted)]">
                Buat sesi langsung dengan mode:
              </p>
              <div className="flex flex-wrap gap-2">
                {["Coding", "Akademik", "Penulisan", "Brainstorming"].map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => onStartWithMode(mode)}
                    className="rounded-md border border-[var(--border-color)] bg-[var(--card-bg)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--text-primary)]"
                  >
                    + {mode}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-lg border border-[var(--border-color)] bg-[var(--card-bg)]">
              <div className="flex items-center justify-between border-b border-[var(--border-color)] bg-[var(--surface-bg)] px-4 py-2.5">
                <div className="flex items-center gap-2">
                  <span className="rounded border border-[var(--border-color)] bg-[var(--card-bg)] px-2 py-0.5 text-[11px] font-semibold text-[var(--text-primary)]">
                    Coding
                  </span>
                  <span className="truncate text-xs font-semibold text-[var(--text-primary)]">
                    Arsitektur REST API dengan NestJS MVC
                  </span>
                </div>
                <span className="text-[11px] font-medium text-[var(--text-muted)]">
                  Disematkan
                </span>
              </div>

              <div className="space-y-3.5 p-4 text-xs leading-6">
                <div className="flex justify-end">
                  <div className="max-w-[85%] rounded-md bg-[var(--accent)] px-3.5 py-2.5 text-white">
                    Bagaimana pembagian tanggung jawab Controller, Service, dan DTO di NestJS?
                  </div>
                </div>

                <div className="flex justify-start">
                  <div className="max-w-[92%] rounded-md border border-[var(--border-color)] bg-[var(--surface-bg)] px-3.5 py-2.5 text-[var(--text-primary)]">
                    <p className="font-semibold text-[var(--text-primary)]">
                      Nopal-AI (Mode Coding)
                    </p>
                    <ol className="mt-1 list-decimal space-y-1 pl-4 text-[var(--text-secondary)]">
                      <li>
                        <strong>Controller</strong>: Menerima request HTTP dan memanggil Service melalui Dependency Injection.
                      </li>
                      <li>
                        <strong>DTO & ValidationPipe</strong>: Memvalidasi input menggunakan <code>class-validator</code>.
                      </li>
                      <li>
                        <strong>Service</strong>: Menjalankan CRUD in-memory dan melempar <code>NotFoundException</code> atau <code>ConflictException</code>.
                      </li>
                    </ol>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-[var(--border-color)] bg-[var(--surface-bg)] px-4 py-2.5 text-xs">
                <code className="text-[11px] text-[var(--text-muted)]">
                  GET /conversations/conv-1
                </code>
                <button
                  type="button"
                  onClick={onEnterWorkspace}
                  className="font-semibold text-[var(--text-primary)] hover:underline"
                >
                  Buka di Workspace →
                </button>
              </div>
            </div>
          </div>
        </section>

        <section id="modes" className="mt-16 scroll-mt-20">
          <div className="flex flex-col justify-between gap-2 border-b border-[var(--border-color)] pb-4 sm:flex-row sm:items-end">
            <h2 className="text-xl font-bold tracking-tight text-[var(--text-primary)]">
              Empat Mode Spesialis
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Pilih contoh prompt untuk langsung menguji pembuatan percakapan di backend.
            </p>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {MODE_CARDS.map((card) => (
              <div
                key={card.mode}
                className="flex flex-col justify-between rounded-lg border border-[var(--border-color)] bg-[var(--card-bg)] p-5"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-[var(--text-primary)]">
                      {card.title}
                    </h3>
                    <span className="rounded border border-[var(--border-color)] bg-[var(--surface-bg)] px-2 py-0.5 text-xs font-medium text-[var(--text-secondary)]">
                      {card.mode}
                    </span>
                  </div>

                  <p className="mt-2 text-xs leading-6 text-[var(--text-secondary)]">
                    {card.summary}
                  </p>

                  <p className="mt-3 border-l-2 border-[var(--border-color)] pl-3 text-xs italic text-[var(--text-muted)]">
                    “{card.examplePrompt}”
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-[var(--border-color)] pt-3.5">
                  <button
                    type="button"
                    onClick={() => onStartWithMode(card.mode)}
                    className="text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  >
                    Sesi Kosong
                  </button>

                  <button
                    type="button"
                    onClick={() => onStartWithPrompt(card.examplePrompt, card.mode)}
                    className="rounded-md bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[var(--accent-hover)]"
                  >
                    Jalankan Prompt →
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section
          id="architecture"
          className="mt-16 scroll-mt-20 rounded-lg border border-[var(--border-color)] bg-[var(--card-bg)] p-6"
        >
          <div className="flex flex-col justify-between gap-4 border-b border-[var(--border-color)] pb-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-bold tracking-tight text-[var(--text-primary)]">
                Integrasi REST API NestJS MVC
              </h2>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                Seluruh interaksi di halaman Workspace terhubung ke endpoint resource{" "}
                <code>/conversations</code> dengan <code>ValidationPipe</code> global.
              </p>
            </div>

            <button
              type="button"
              onClick={onEnterWorkspace}
              className="shrink-0 rounded-md bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-hover)]"
            >
              Uji CRUD di Workspace →
            </button>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {ENDPOINTS.map((ep) => (
              <div
                key={ep.method}
                className="rounded-md border border-[var(--border-color)] bg-[var(--surface-bg)] p-3.5 text-xs"
              >
                <code className="font-semibold text-[var(--text-primary)]">
                  {ep.method}
                </code>
                <p className="mt-1 text-[var(--text-secondary)]">{ep.detail}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="mt-10 border-t border-[var(--border-color)] bg-[var(--header-bg)] py-5">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 text-xs text-[var(--text-muted)] sm:flex-row sm:px-8">
          <span>Nopal-AI · React 19 + NestJS 11 MVC</span>
          <button
            type="button"
            onClick={onEnterWorkspace}
            className="font-semibold text-[var(--text-primary)] hover:underline"
          >
            Buka Workspace →
          </button>
        </div>
      </footer>
    </div>
  );
}
