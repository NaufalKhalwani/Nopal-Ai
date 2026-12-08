import { useState } from "react";
import HeroThinkingScene from "./HeroThinkingScene";
import {
  AnimatedContent,
  Aurora,
  BlurText,
  ClickSpark,
  DecryptedText,
  DotGrid,
  FloatingDock,
  Magnet,
  PromptMarquee,
  RotatingText,
  ShinyText,
  SplitText,
  StarBorder,
  TiltedSpotlightCard,
} from "./ReactBits";

const ROTATING_TOPICS = ["Ngoding", "Belajar", "Menulis", "Ide Baru"];

const FEATURE_CARDS = [
  {
    mode: "Coding",
    label: "Ngoding",
    title: "Bantu Ngoding & Cari Bug",
    summary:
      "Jelaskan error yang bikin macet, rapikan kode yang berantakan, atau minta contoh solusi langkah demi langkah.",
    examplePrompt:
      "Bantu saya memperbaiki error saat mengambil data di JavaScript dan jelaskan penyebabnya dengan sederhana.",
  },
  {
    mode: "Akademik",
    label: "Belajar",
    title: "Teman Belajar & Ringkas Materi",
    summary:
      "Pahami topik kuliah atau pelajaran yang rumit lewat penjelasan runtut, analogi sederhana, dan poin penting siap hafal.",
    examplePrompt:
      "Jelaskan konsep dasar struktur data Stack dan Queue dengan analogi kehidupan sehari-hari.",
  },
  {
    mode: "Penulisan",
    label: "Menulis",
    title: "Partner Menulis & Rapikan Teks",
    summary:
      "Susun kerangka esai, email profesional, artikel blog, hingga laporan agar bahasanya mengalir dan langsung ke inti.",
    examplePrompt:
      "Bantu saya menulis email perkenalan profesional untuk melamar magang di bidang teknologi.",
  },
  {
    mode: "Brainstorming",
    label: "Ide Baru",
    title: "Cari Ide & Susun Rencana",
    summary:
      "Saat buntu mencari ide konten, topik tugas akhir, atau fitur produk baru, ajak Nopal-AI memetakan opsi terbaik.",
    examplePrompt:
      "Beri saya 5 ide aplikasi sederhana yang berguna untuk membantu produktivitas mahasiswa sehari-hari.",
  },
];

const MARQUEE_ROW_1 = [
  {
    tag: "Ngoding",
    label: "Jelaskan error async/await di JavaScript",
    mode: "Coding",
    prompt: "Jelaskan cara kerja async/await di JavaScript beserta contoh error yang paling sering terjadi.",
  },
  {
    tag: "Belajar",
    label: "Rangkum materi basis data relasional",
    mode: "Akademik",
    prompt: "Buat rangkuman ringkas tentang primary key, foreign key, dan relasi tabel agar mudah dipahami.",
  },
  {
    tag: "Menulis",
    label: "Rapikan paragraf laporan praktikum",
    mode: "Penulisan",
    prompt: "Bantu saya menyusun struktur laporan praktikum yang rapi, jelas, dan langsung ke poin utama.",
  },
  {
    tag: "Ide Baru",
    label: "5 ide proyek portofolio untuk pemula",
    mode: "Brainstorming",
    prompt: "Berikan 5 ide proyek web portofolio yang menarik dan realistis untuk mahasiswa.",
  },
  {
    tag: "Ngoding",
    label: "Tips bikin tampilan responsif di mobile",
    mode: "Coding",
    prompt: "Apa saja tips praktis agar tampilan website tetap rapi di layar HP maupun laptop?",
  },
];

const MARQUEE_ROW_2 = [
  {
    tag: "Menulis",
    label: "Tulis email lamaran magang yang natural",
    mode: "Penulisan",
    prompt: "Buatkan contoh email lamaran magang bidang IT yang sopan, singkat, dan meyakinkan.",
  },
  {
    tag: "Ide Baru",
    label: "Susun jadwal belajar 7 hari sebelum ujian",
    mode: "Brainstorming",
    prompt: "Bantu saya menyusun rencana belajar efektif selama 7 hari menjelang ujian akhir.",
  },
  {
    tag: "Belajar",
    label: "Beda algoritma pencarian linear vs binary",
    mode: "Akademik",
    prompt: "Jelaskan perbedaan Linear Search dan Binary Search beserta kapan sebaiknya memakai masing-masing.",
  },
  {
    tag: "Ngoding",
    label: "Cara merapikan komponen React yang terlalu panjang",
    mode: "Coding",
    prompt: "Bagaimana cara memecah komponen React yang terlalu panjang agar lebih mudah dirawat?",
  },
  {
    tag: "Menulis",
    label: "Buat kerangka presentasi 5 menit yang padat",
    mode: "Penulisan",
    prompt: "Susunkan kerangka slide presentasi proyek berdurasi 5 menit agar audiens langsung paham.",
  },
];

const HOW_IT_WORKS = [
  {
    title: "Langsung tulis pertanyaan Anda",
    detail:
      "Tidak perlu pengaturan rumit. Ketik apa yang sedang Anda kerjakan atau pilih topik yang sesuai.",
  },
  {
    title: "Dapatkan jawaban terarah",
    detail:
      "Nopal-AI menyesuaikan gaya jawaban sesuai kebutuhan Anda—baik untuk ngoding, belajar, menulis, maupun mencari ide.",
  },
  {
    title: "Lanjutkan kapan saja",
    detail:
      "Setiap obrolan otomatis tersimpan rapi di riwayat percakapan. Anda bisa menyematkan diskusi penting atau mengganti judulnya.",
  },
];

const NAV_ITEMS = [
  { href: "#kegunaan", label: "Kegunaan" },
  { href: "#inspirasi", label: "Contoh Prompt" },
  { href: "#cara-pakai", label: "Cara Pakai" },
];

function NopalLogo() {
  return (
    <a
      href="#"
      className="group inline-flex items-center gap-2.5 focus:outline-none"
      aria-label="Nopal-AI Beranda"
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
      <span className="font-display text-lg font-bold tracking-tight text-[var(--text-primary)]">
        Nopal<span className="text-[var(--accent)]">.ai</span>
      </span>
    </a>
  );
}

function ThemeIcon({ isDark }) {
  if (isDark) {
    return (
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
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
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
    </svg>
  );
}

export default function LandingPage({
  theme,
  onThemeChange,
  onEnterWorkspace,
  onStartWithMode,
  onStartWithPrompt,
}) {
  const isDark = theme === "dark";
  const [quickPrompt, setQuickPrompt] = useState("");
  const [hoveredNav, setHoveredNav] = useState(null);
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

  const dockItems = [
    ...FEATURE_CARDS.map((item) => ({
      label: item.label,
      onClick: () => onStartWithMode(item.mode),
    })),
    {
      label: "Buka Chat",
      primary: true,
      onClick: onEnterWorkspace,
    },
  ];

  return (
    <ClickSpark>
      <div className="min-h-dvh overflow-x-clip bg-[var(--page-bg)] text-[var(--text-primary)]">
      <header className="sticky top-0 z-40 px-4 pt-3 sm:px-6">
        <div className="mx-auto max-w-5xl rounded-xl border border-[var(--border-color)] bg-[var(--card-bg)] shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
          <div className="flex h-14 items-center justify-between px-4 sm:px-5">
            <NopalLogo />

            <nav
              aria-label="Navigasi utama"
              onMouseLeave={() => setHoveredNav(null)}
              className="hidden items-center gap-1 rounded-lg bg-[var(--surface-bg)] p-1 md:flex"
            >
              {NAV_ITEMS.map((item) => {
                const isHovered = hoveredNav === item.href;
                return (
                  <a
                    key={item.href}
                    href={item.href}
                    onMouseEnter={() => setHoveredNav(item.href)}
                    className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors duration-150 ${
                      isHovered
                        ? "bg-[var(--card-bg)] text-[var(--text-primary)] shadow-[0_1px_2px_rgba(0,0,0,0.06)]"
                        : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {item.label}
                  </a>
                );
              })}
            </nav>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onThemeChange(isDark ? "light" : "dark")}
                aria-label={
                  isDark ? "Ganti ke tema terang" : "Ganti ke tema gelap"
                }
                title={isDark ? "Tema terang" : "Tema gelap"}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-color)] bg-[var(--surface-bg)] text-[var(--text-secondary)] transition-colors hover:border-[var(--input-border)] hover:text-[var(--text-primary)]"
              >
                <ThemeIcon isDark={isDark} />
              </button>

              <button
                type="button"
                onClick={onEnterWorkspace}
                className="inline-flex h-9 items-center rounded-lg bg-[var(--accent)] px-4 text-xs font-semibold text-white transition-colors hover:bg-[var(--accent-hover)]"
              >
                Mulai Chat
              </button>

              <button
                type="button"
                onClick={() => setMobileMenuOpen((open) => !open)}
                aria-label="Buka menu navigasi"
                aria-expanded={mobileMenuOpen}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-color)] bg-[var(--surface-bg)] text-[var(--text-secondary)] md:hidden"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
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
              className="flex flex-col gap-1 border-t border-[var(--border-color)] px-3 py-2.5 md:hidden"
            >
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-md px-3 py-2 text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--surface-bg)] hover:text-[var(--text-primary)]"
                >
                  {item.label}
                </a>
              ))}
            </nav>
          )}
        </div>
      </header>

      <section className="relative overflow-hidden border-b border-[var(--border-color)]">
        <Aurora isDark={isDark} />
        <DotGrid isDark={isDark} />

        <div className="relative z-10 mx-auto max-w-6xl px-5 py-14 sm:px-8 sm:py-22">
          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
            <div className="min-w-0 lg:col-span-6">
              <p className="text-xs font-semibold uppercase tracking-[0.14em]">
                <ShinyText>Asisten AI Harian Anda</ShinyText>
              </p>

              <h1 className="mt-4 font-display text-4xl font-bold leading-[1.08] tracking-[-0.03em] text-[var(--text-primary)] sm:text-6xl">
                <SplitText text="Teman berpikir untuk" />{" "}
                <RotatingText
                  words={ROTATING_TOPICS}
                  className="text-[var(--accent)]"
                />
              </h1>

              <p className="mt-5 max-w-lg text-base leading-7 text-[var(--text-secondary)]">
                Tanya apa saja—dari memperbaiki kode, meringkas materi kuliah,
                merapikan tulisan, sampai mencari ide segar. Cepat, rapi, dan
                siap dipakai kapan pun Anda butuh.
              </p>

              <StarBorder className="mt-7 w-full">
                <form
                  onSubmit={handleQuickSubmit}
                  className="flex w-full flex-col gap-2.5 rounded-[0.52rem] bg-[var(--card-bg)] p-2 sm:flex-row sm:items-center"
                >
                  <input
                    type="text"
                    value={quickPrompt}
                    onChange={(event) => setQuickPrompt(event.target.value)}
                    placeholder="Tulis pertanyaan Anda di sini..."
                    aria-label="Tulis pertanyaan untuk Nopal-AI"
                    className="w-full flex-1 bg-transparent px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
                  />
                  <Magnet>
                    <button
                      type="submit"
                      className="w-full rounded-md bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-hover)] sm:w-auto"
                    >
                      Tanya Sekarang
                    </button>
                  </Magnet>
                </form>
              </StarBorder>

              <div className="mt-6 flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
                <span>Atau langsung mulai topik:</span>
                {FEATURE_CARDS.map((item) => (
                  <button
                    key={item.mode}
                    type="button"
                    onClick={() => onStartWithMode(item.mode)}
                    className="rounded-md border border-[var(--border-color)] bg-[var(--card-bg)] px-2.5 py-1 font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--text-primary)]"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="min-w-0 lg:col-span-6">
              <HeroThinkingScene
                isDark={isDark}
                onTryPrompt={(prompt) => onStartWithPrompt(prompt, "General")}
              />
            </div>
          </div>
        </div>
      </section>

      <section
        id="inspirasi"
        className="scroll-mt-20 border-b border-[var(--border-color)] bg-[var(--surface-bg)] py-10"
      >
        <div className="mx-auto mb-5 max-w-6xl px-5 sm:px-8">
          <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
            <BlurText text="Bingung mau tanya apa?" />
          </h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Klik salah satu prompt di bawah untuk langsung memulai percakapan.
          </p>
        </div>

        <div className="space-y-2">
          <PromptMarquee
            items={MARQUEE_ROW_1}
            direction="left"
            onSelect={onStartWithPrompt}
          />
          <PromptMarquee
            items={MARQUEE_ROW_2}
            direction="right"
            onSelect={onStartWithPrompt}
          />
        </div>
      </section>

      <main className="mx-auto max-w-6xl px-5 sm:px-8">
        <section id="kegunaan" className="scroll-mt-20 py-20">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
              <BlurText text="Satu asisten, empat fokus utama" />
            </h2>
            <p className="mt-3 text-sm leading-6 text-[var(--text-secondary)] sm:text-base">
              Pilih fokus sesuai kebutuhan Anda agar setiap jawaban lebih tepat
              sasaran, tidak bertele-tele, dan langsung bisa dipakai.
            </p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2">
            {FEATURE_CARDS.map((card, idx) => (
              <AnimatedContent key={card.mode} delay={idx * 90}>
                <TiltedSpotlightCard className="h-full rounded-lg border border-[var(--border-color)] bg-[var(--card-bg)] p-6 transition-colors hover:border-[var(--accent)]">
                  <div>
                    <div className="flex items-baseline justify-between gap-3">
                      <h3 className="font-display text-xl font-bold tracking-tight text-[var(--text-primary)]">
                        {card.title}
                      </h3>
                      <span className="text-xs font-semibold text-[var(--accent)]">
                        <DecryptedText text={card.label} />
                      </span>
                    </div>

                    <p className="mt-3 text-sm leading-6 text-[var(--text-secondary)]">
                      {card.summary}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-[var(--border-color)] pt-4">
                    <button
                      type="button"
                      onClick={() => onStartWithMode(card.mode)}
                      className="text-xs font-semibold text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
                    >
                      Mulai Obrolan Baru
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        onStartWithPrompt(card.examplePrompt, card.mode)
                      }
                      className="text-xs font-semibold text-[var(--accent)] hover:underline"
                    >
                      Coba Contoh
                    </button>
                  </div>
                </TiltedSpotlightCard>
              </AnimatedContent>
            ))}
          </div>
        </section>

        <section
          id="cara-pakai"
          className="scroll-mt-20 border-t border-[var(--border-color)] py-20"
        >
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
              <BlurText text="Cara pakai yang sederhana" />
            </h2>
            <p className="mt-3 text-sm leading-6 text-[var(--text-secondary)] sm:text-base">
              Dirancang supaya Anda bisa langsung fokus pada pekerjaan tanpa
              harus menghafal perintah rumit.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {HOW_IT_WORKS.map((step, index) => (
              <AnimatedContent key={step.title} delay={index * 110}>
                <div className="border-t-2 border-[var(--border-color)] pt-5">
                  <span className="font-display text-sm font-bold text-[var(--accent)]">
                    Langkah {index + 1}
                  </span>
                  <h3 className="mt-2 font-display text-lg font-bold tracking-tight text-[var(--text-primary)]">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">
                    {step.detail}
                  </p>
                </div>
              </AnimatedContent>
            ))}
          </div>
        </section>

        <section className="relative mb-20 overflow-hidden rounded-xl border border-[var(--border-color)] bg-[var(--surface-bg)] px-6 py-14 text-center sm:px-12">
          <Aurora isDark={isDark} />
          <div className="relative z-10">
            <h2 className="font-display text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
              <BlurText text="Siap mulai obrolan pertama Anda?" />
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-[var(--text-secondary)] sm:text-base">
              Buka ruang chat Nopal-AI dan selesaikan tugas, tulisan, atau ide
              Anda dengan lebih cepat hari ini.
            </p>
            <div className="mt-7 flex justify-center">
              <Magnet>
                <StarBorder>
                  <button
                    type="button"
                    onClick={onEnterWorkspace}
                    className="rounded-[0.52rem] bg-[var(--accent)] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-hover)]"
                  >
                    Buka Nopal-AI Sekarang
                  </button>
                </StarBorder>
              </Magnet>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[var(--border-color)] bg-[var(--header-bg)] py-8 pb-24">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-5 text-xs text-[var(--text-muted)] sm:flex-row sm:px-8">
          <span>© 2026 Nopal-AI · Asisten AI untuk Belajar, Ngoding, dan Menulis</span>
          <button
            type="button"
            onClick={onEnterWorkspace}
            className="font-semibold text-[var(--text-primary)] hover:underline"
          >
            Mulai Chat
          </button>
        </div>
      </footer>

      <FloatingDock items={dockItems} />
    </div>
    </ClickSpark>
  );
}
