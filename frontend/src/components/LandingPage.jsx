import { useState } from "react";
import HorizonMoonCanvas from "./HorizonMoonCanvas";
import { BlurText, Magnet, SplitText, SpotlightCard } from "./ReactBits";

const NAV_ITEMS = [
  { href: "#beranda", label: "Beranda" },
  { href: "#tentang", label: "Tentang" },
  { href: "#eksplorasi", label: "Eksplorasi" },
  { href: "#fitur", label: "Fitur" },
  { href: "#ringkasan", label: "Ringkasan" },
];

const ARC_SCENARIOS = [
  {
    title: "Debug REST API",
    tag: "Coding",
    mode: "Coding",
    prompt:
      "Bantu saya menganalisis error CORS dan validasi DTO pada backend NestJS yang terhubung ke React Vite.",
    pos: "left-[2%] top-[196px] -rotate-[24deg]",
  },
  {
    title: "Ringkas Materi",
    tag: "Akademik",
    mode: "Akademik",
    prompt:
      "Jelaskan konsep dasar arsitektur MVC dan Dependency Injection dengan analogi yang mudah dipahami.",
    pos: "left-[10%] top-[116px] -rotate-[16deg]",
  },
  {
    title: "Susun README",
    tag: "Penulisan",
    mode: "Penulisan",
    prompt:
      "Bantu saya menyusun kerangka README proyek fullstack yang ringkas, rapi, dan mudah diikuti.",
    pos: "left-[22%] top-[52px] -rotate-[8deg]",
  },
  {
    title: "Ide MVP Baru",
    tag: "Brainstorming",
    mode: "Brainstorming",
    prompt:
      "Beri saya 5 ide aplikasi web produktivitas mahasiswa lengkap dengan fitur MVP realistis.",
    pos: "left-1/2 top-[22px] -translate-x-1/2 rotate-0",
  },
  {
    title: "Skema Prisma",
    tag: "Coding",
    mode: "Coding",
    prompt:
      "Bagaimana praktik terbaik merancang relasi 1-to-many dan indeks pada Prisma PostgreSQL?",
    pos: "right-[22%] top-[52px] rotate-[8deg]",
  },
  {
    title: "Rapikan React",
    tag: "Coding",
    mode: "Coding",
    prompt:
      "Bagaimana cara memecah komponen React yang terlalu panjang agar bersih dan mudah dirawat?",
    pos: "right-[10%] top-[116px] rotate-[16deg]",
  },
  {
    title: "Email Magang",
    tag: "Penulisan",
    mode: "Penulisan",
    prompt:
      "Buatkan contoh email lamaran magang bidang software engineering yang sopan, singkat, dan natural.",
    pos: "right-[2%] top-[196px] rotate-[24deg]",
  },
];

const MINI_HIGHLIGHTS = [
  {
    title: "5 Mode Asisten",
    desc: "General, Coding, Akademik, Penulisan, dan Brainstorming.",
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 2 2 7l10 5 10-5-10-5Z" />
        <path d="m2 17 10 5 10-5" />
        <path d="m2 12 10 5 10-5" />
      </svg>
    ),
  },
  {
    title: "Riwayat Tersimpan",
    desc: "Setiap sesi dan pesan tersimpan rapi di PostgreSQL.",
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <ellipse cx="12" cy="5" rx="9" ry="3" />
        <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
        <path d="M3 12c0 1.66 4 3 9 3s9-1.34 9-3" />
      </svg>
    ),
  },
  {
    title: "Ekspor Transkrip",
    desc: "Unduh seluruh percakapan dalam format Markdown (.md).",
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
        <polyline points="7 10 12 15 17 10" />
        <line x1="12" x2="12" y1="15" y2="3" />
      </svg>
    ),
  },
  {
    title: "Tema Gelap & Terang",
    desc: "Nyaman dipakai siang maupun malam di desktop atau HP.",
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2" />
        <path d="M12 20v2" />
        <path d="m4.93 4.93 1.41 1.41" />
        <path d="m17.66 17.66 1.41 1.41" />
      </svg>
    ),
  },
];

function NopalLogo() {
  return (
    <a
      href="#beranda"
      className="group inline-flex items-center gap-2.5 focus:outline-none"
      aria-label="Nopal-AI Beranda"
    >
      <svg
        width="28"
        height="28"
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
      <span className="font-display text-base font-bold tracking-tight text-[var(--text-primary)]">
        Nopal<span className="text-[var(--accent)]">.ai</span>
      </span>
    </a>
  );
}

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

export default function LandingPage({
  theme,
  onThemeChange,
  conversationCount = 0,
  onEnterWorkspace,
  onStartWithMode,
  onStartWithPrompt,
}) {
  const isDark = theme === "dark";
  const [quickPrompt, setQuickPrompt] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  function handleQuickSubmit(event) {
    event.preventDefault();
    const trimmed = quickPrompt.trim();
    if (!trimmed) {
      onEnterWorkspace();
      return;
    }
    onStartWithPrompt(trimmed, "General");
    setQuickPrompt("");
  }

  return (
    <div className="min-h-dvh overflow-x-clip bg-[var(--page-bg)] text-[var(--text-primary)]">
      <header className="sticky top-0 z-40 bg-[#fafaf9]/85 backdrop-blur-md dark:bg-[#0a0c10]/85">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:h-16 sm:px-6">
          <NopalLogo />

          <nav aria-label="Navigasi utama" className="hidden items-center gap-6 md:flex">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-xs font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onThemeChange(isDark ? "light" : "dark")}
              aria-label={isDark ? "Ganti ke tema terang" : "Ganti ke tema gelap"}
              title={isDark ? "Tema terang" : "Tema gelap"}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-color)] bg-[var(--card-bg)] text-[var(--text-secondary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--text-primary)]"
            >
              <ThemeIcon isDark={isDark} />
            </button>

            <button
              type="button"
              onClick={onEnterWorkspace}
              className="inline-flex h-8 items-center rounded-lg bg-[var(--accent)] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[var(--accent-hover)]"
            >
              Mulai Chat
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((open) => !open)}
              aria-label="Buka menu navigasi"
              aria-expanded={mobileMenuOpen}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-color)] bg-[var(--card-bg)] text-[var(--text-secondary)] md:hidden"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                {mobileMenuOpen ? (
                  <>
                    <path d="M18 6 6 18" />
                    <path d="m6 6 12 12" />
                  </>
                ) : (
                  <>
                    <path d="M4 7h16" />
                    <path d="M4 12h16" />
                    <path d="M4 17h16" />
                  </>
                )}
              </svg>
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav
            aria-label="Navigasi seluler"
            className="flex flex-col gap-1 border-t border-[var(--border-color)] bg-[var(--page-bg)] px-4 py-2.5 md:hidden"
          >
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--surface-bg)] hover:text-[var(--text-primary)]"
              >
                {item.label}
              </a>
            ))}
          </nav>
        )}
      </header>

      <section
        id="beranda"
        className="relative flex min-h-[calc(100dvh-4rem)] flex-col justify-between overflow-hidden border-b border-[var(--border-color)]"
      >
        <HorizonMoonCanvas isDark={isDark} />

        <div className="relative z-10 mx-auto max-w-4xl px-5 pt-14 text-center sm:px-8 sm:pt-20">
          <h1 className="font-display text-3xl font-medium tracking-[-0.03em] text-[var(--text-secondary)] sm:text-5xl">
            <SplitText text="Asisten AI Cerdas" />
            <span className="mt-1 block text-4xl font-bold leading-[1.08] tracking-[-0.035em] text-[var(--text-primary)] sm:text-6xl">
              <SplitText text="Untuk Setiap Kebutuhan" delayBase={160} />
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-xl text-sm leading-6 text-[var(--text-secondary)] sm:text-base sm:leading-7">
            Ngoding, memahami materi kuliah, merapikan tulisan, dan merancang
            ide baru dalam satu ruang chat yang mengingat konteks Anda.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Magnet>
              <button
                type="button"
                onClick={onEnterWorkspace}
                className="inline-flex h-10 items-center rounded-lg bg-[var(--text-primary)] px-5 text-xs font-semibold text-[var(--page-bg)] transition-opacity hover:opacity-90"
              >
                Mulai Chat Sekarang
              </button>
            </Magnet>
            <a
              href="#eksplorasi"
              className="inline-flex h-10 items-center rounded-lg border border-[var(--border-color)] bg-white/90 px-5 text-xs font-semibold text-[var(--text-primary)] backdrop-blur-sm transition-colors hover:border-[var(--accent)] dark:bg-[#131720]/90"
            >
              Lihat Kemampuan
            </a>
          </div>
        </div>

        <div className="relative z-10 flex flex-wrap items-center justify-center gap-x-7 gap-y-2 px-5 pb-6 pt-32 text-[11px] font-semibold tracking-wide text-[var(--text-secondary)] sm:gap-x-12 sm:text-xs">
          <span>Coding</span>
          <span>Akademik</span>
          <span>Penulisan</span>
          <span>Brainstorming</span>
          <span>Draf AI</span>
        </div>
      </section>

      <section
        id="tentang"
        className="scroll-mt-20 px-5 py-20 text-center sm:px-8 sm:py-28"
      >
        <div className="mx-auto max-w-3xl">
          <h2 className="font-display text-2xl font-semibold leading-[1.35] tracking-[-0.025em] text-[var(--text-primary)] sm:text-4xl">
            <BlurText text="Dirancang untuk kejelasan, kecepatan, dan alur kerja nyata. Nopal-AI membantu Anda berpindah dari ide mentah menjadi jawaban terstruktur dalam hitungan detik." />
          </h2>

          <div className="mt-8 flex justify-center">
            <button
              type="button"
              onClick={onEnterWorkspace}
              className="inline-flex h-10 items-center rounded-lg bg-[var(--accent)] px-5 text-xs font-semibold text-white transition-colors hover:bg-[var(--accent-hover)]"
            >
              Buka Ruang Chat
              {conversationCount > 0 ? ` (${conversationCount} sesi)` : ""}
            </button>
          </div>
        </div>
      </section>

      <section
        id="eksplorasi"
        className="scroll-mt-20 border-t border-[var(--border-color)] px-5 py-20 sm:px-8 sm:py-24"
      >
        <div className="mx-auto max-w-6xl">
          <div className="relative hidden h-[360px] md:block">
            {ARC_SCENARIOS.map((item) => (
              <button
                key={item.title}
                type="button"
                onClick={() => onStartWithPrompt(item.prompt, item.mode)}
                className={`group absolute w-[126px] rounded-2xl border border-[var(--border-color)] bg-[var(--card-bg)] p-3.5 text-left transition-all duration-200 hover:-translate-y-1.5 hover:border-[var(--accent)] lg:w-[146px] ${item.pos}`}
              >
                <span className="text-[10px] font-semibold text-[var(--accent)]">
                  {item.tag}
                </span>
                <span className="mt-2 block font-display text-xs font-bold leading-snug text-[var(--text-primary)] lg:text-sm">
                  {item.title}
                </span>
                <span className="mt-1.5 block text-[10px] font-medium text-[var(--text-muted)] group-hover:text-[var(--text-primary)]">
                  Coba prompt
                </span>
              </button>
            ))}

            <div className="absolute inset-x-0 bottom-0 mx-auto max-w-md text-center">
              <h2 className="font-display text-3xl font-bold tracking-[-0.03em] text-[var(--text-primary)] sm:text-4xl">
                Penuh Kemampuan Nyata.
              </h2>
              <p className="mt-2 text-xs leading-5 text-[var(--text-muted)] sm:text-sm">
                Klik salah satu kartu skenario di atas untuk langsung memulai
                percakapan dengan mode yang sesuai.
              </p>
              <button
                type="button"
                onClick={onEnterWorkspace}
                className="mt-5 inline-flex h-9 items-center rounded-lg bg-[var(--accent)] px-5 text-xs font-semibold text-white transition-colors hover:bg-[var(--accent-hover)]"
              >
                Coba Sekarang
              </button>
            </div>
          </div>

          <div className="md:hidden">
            <div className="text-center">
              <h2 className="font-display text-3xl font-bold tracking-[-0.03em] text-[var(--text-primary)]">
                Penuh Kemampuan Nyata.
              </h2>
              <p className="mt-2 text-xs leading-5 text-[var(--text-muted)]">
                Pilih salah satu skenario di bawah untuk langsung memulai chat.
              </p>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3">
              {ARC_SCENARIOS.slice(0, 6).map((item) => (
                <button
                  key={item.title}
                  type="button"
                  onClick={() => onStartWithPrompt(item.prompt, item.mode)}
                  className="rounded-xl border border-[var(--border-color)] bg-[var(--card-bg)] p-3.5 text-left transition-colors hover:border-[var(--accent)]"
                >
                  <span className="text-[10px] font-semibold text-[var(--accent)]">
                    {item.tag}
                  </span>
                  <span className="mt-1.5 block font-display text-sm font-bold text-[var(--text-primary)]">
                    {item.title}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="fitur" className="scroll-mt-20 px-5 pb-16 sm:px-8">
        <div className="mx-auto grid max-w-6xl gap-5 md:grid-cols-3">
          <SpotlightCard
            as="button"
            onClick={() => onStartWithMode("Coding")}
            className="flex flex-col justify-between rounded-2xl border border-[var(--border-color)] bg-[var(--card-bg)] p-6 text-left transition-colors hover:border-[var(--accent)]"
          >
            <div>
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--accent)] text-white">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                </svg>
              </span>
              <h3 className="mt-4 font-display text-lg font-bold tracking-tight text-[var(--text-primary)]">
                Konteks Multi-Turn
              </h3>
              <p className="mt-1.5 text-xs leading-5 text-[var(--text-muted)]">
                Menjaga alur diskusi agar jawaban lanjutan selalu nyambung
                dengan pesan sebelumnya di setiap mode.
              </p>
            </div>

            <div className="lp-bento-dotgrid relative mt-6 flex h-36 flex-col items-center justify-between overflow-hidden rounded-xl border border-[var(--border-color)] bg-[var(--surface-bg)] p-4">
              <div className="flex w-full justify-between text-[10px] font-medium text-[var(--text-secondary)]">
                <span className="rounded-md border border-[var(--border-color)] bg-[var(--card-bg)] px-2 py-1">Coding</span>
                <span className="rounded-md border border-[var(--border-color)] bg-[var(--card-bg)] px-2 py-1">Akademik</span>
                <span className="rounded-md border border-[var(--border-color)] bg-[var(--card-bg)] px-2 py-1">Ide</span>
              </div>
              <svg viewBox="0 0 240 52" className="h-12 w-full" fill="none" aria-hidden="true">
                <path d="M30 2 C 30 30, 120 18, 120 48" stroke="var(--accent)" strokeOpacity="0.45" strokeWidth="1.5" />
                <path d="M120 2 L 120 48" stroke="var(--accent)" strokeOpacity="0.65" strokeWidth="1.5" />
                <path d="M210 2 C 210 30, 120 18, 120 48" stroke="var(--accent)" strokeOpacity="0.45" strokeWidth="1.5" />
              </svg>
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--accent)] text-[10px] font-bold text-white">
                AI
              </span>
            </div>
          </SpotlightCard>

          <SpotlightCard
            as="button"
            onClick={onEnterWorkspace}
            className="flex flex-col justify-between rounded-2xl border border-[var(--border-color)] bg-[var(--card-bg)] p-6 text-left transition-colors hover:border-[var(--accent)]"
          >
            <div>
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--accent)] text-white">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  <path d="m9 12 2 2 4-4" />
                </svg>
              </span>
              <h3 className="mt-4 font-display text-lg font-bold tracking-tight text-[var(--text-primary)]">
                Draf AI Terkendali
              </h3>
              <p className="mt-1.5 text-xs leading-5 text-[var(--text-muted)]">
                Fitur Buat Draf AI dilindungi autentikasi token dan hanya
                disimpan ke database setelah Anda konfirmasi.
              </p>
            </div>

            <div className="lp-bento-dotgrid relative mt-6 flex h-36 items-center justify-center overflow-hidden rounded-xl border border-[var(--border-color)] bg-[var(--surface-bg)]">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-600/15 ring-8 ring-blue-600/10 dark:bg-blue-500/15 dark:ring-blue-500/10">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--accent)] text-white">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="m5 12 5 5L20 7" />
                  </svg>
                </div>
              </div>
            </div>
          </SpotlightCard>

          <SpotlightCard
            as="button"
            onClick={() => onStartWithMode("Penulisan")}
            className="flex flex-col justify-between rounded-2xl border border-[var(--border-color)] bg-[var(--card-bg)] p-6 text-left transition-colors hover:border-[var(--accent)]"
          >
            <div>
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--accent)] text-white">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <polyline points="16 18 22 12 16 6" />
                  <polyline points="8 6 2 12 8 18" />
                </svg>
              </span>
              <h3 className="mt-4 font-display text-lg font-bold tracking-tight text-[var(--text-primary)]">
                Respons Markdown Rapi
              </h3>
              <p className="mt-1.5 text-xs leading-5 text-[var(--text-muted)]">
                Heading, daftar, tabel, dan blok kode dirender bersih lengkap
                dengan tombol salin sekali klik.
              </p>
            </div>

            <div className="relative mt-6 flex h-36 flex-col justify-center gap-2 overflow-hidden rounded-xl border border-[var(--border-color)] bg-[var(--surface-bg)] p-4">
              <div className="text-[11px] font-bold text-[var(--text-primary)]">
                1. Contoh Request API
              </div>
              <div className="flex items-center gap-1.5 text-[10px] text-[var(--text-secondary)]">
                <span className="h-1 w-1 rounded-full bg-[var(--accent)]" />
                <span>Validasi DTO sebelum masuk service</span>
              </div>
              <div className="mt-1 rounded-lg border border-[var(--border-color)] bg-[var(--card-bg)] px-2.5 py-2 font-mono text-[10px] text-[var(--text-primary)]">
                const res = await fetch(API_URL);
              </div>
            </div>
          </SpotlightCard>
        </div>
      </section>

      <section
        id="ringkasan"
        className="scroll-mt-20 border-t border-[var(--border-color)] px-5 py-12 sm:px-8"
      >
        <div className="mx-auto grid max-w-6xl gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {MINI_HIGHLIGHTS.map((item) => (
            <div key={item.title} className="space-y-1.5">
              <div className="flex items-center gap-2 text-[var(--text-primary)]">
                <span className="text-[var(--accent)]">{item.icon}</span>
                <h3 className="text-xs font-bold">{item.title}</h3>
              </div>
              <p className="text-xs leading-5 text-[var(--text-muted)]">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="lp-bottom-glow border-t border-[var(--border-color)] px-5 py-20 text-center sm:px-8">
        <div className="mx-auto max-w-xl">
          <h2 className="font-display text-2xl font-bold tracking-[-0.03em] text-[var(--text-primary)] sm:text-4xl">
            Mulai obrolan pertama Anda.
          </h2>
          <p className="mt-2.5 text-xs leading-5 text-[var(--text-secondary)] sm:text-sm">
            Ketik pertanyaan langsung di bawah atau buka ruang chat penuh.
          </p>

          <form
            onSubmit={handleQuickSubmit}
            className="mt-6 flex flex-col gap-2 rounded-xl border border-[var(--border-color)] bg-[var(--card-bg)] p-2 sm:flex-row sm:items-center"
          >
            <input
              type="text"
              value={quickPrompt}
              onChange={(event) => setQuickPrompt(event.target.value)}
              placeholder="Tulis pertanyaan Anda di sini..."
              aria-label="Tulis pertanyaan untuk Nopal-AI"
              className="w-full flex-1 bg-transparent px-3 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none sm:text-sm"
            />
            <button
              type="submit"
              className="rounded-lg bg-[var(--accent)] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[var(--accent-hover)]"
            >
              Buka Nopal-AI
            </button>
          </form>
        </div>
      </section>

      <footer className="border-t border-[var(--border-color)] bg-[var(--page-bg)] py-6">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-5 text-[11px] text-[var(--text-muted)] sm:flex-row sm:px-8">
          <span>© 2026 Nopal-AI · Asisten AI untuk Belajar, Ngoding, dan Menulis</span>
          <button
            type="button"
            onClick={onEnterWorkspace}
            className="font-semibold text-[var(--text-primary)] hover:text-[var(--accent)]"
          >
            Mulai Chat
          </button>
        </div>
      </footer>
    </div>
  );
}
