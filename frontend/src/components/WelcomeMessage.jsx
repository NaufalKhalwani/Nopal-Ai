const suggestions = [
  {
    mode: "Coding",
    title: "Arsitektur & Debugging Kode",
    description: "Rancang REST API, bedah alur kode, dan perbaiki bug.",
    prompt:
      "Bantu saya merancang struktur modul backend NestJS yang rapi beserta validasi DTO dan penanganan error-nya.",
  },
  {
    mode: "Akademik",
    title: "Pahami Materi Kuliah",
    description: "Rangkum konsep teknis, algoritma, dan studi kasus.",
    prompt:
      "Jelaskan konsep arsitektur MVC dan Dependency Injection secara ringkas beserta contoh penerapannya.",
  },
  {
    mode: "Penulisan",
    title: "Susun Laporan & Dokumentasi",
    description: "Buat draf README, laporan tugas, atau dokumentasi teknis.",
    prompt:
      "Bantu saya menyusun kerangka dokumentasi README proyek fullstack yang jelas dan langsung ke inti.",
  },
  {
    mode: "Brainstorming",
    title: "Eksplorasi Ide Proyek",
    description: "Petakan masalah utama, fitur MVP, dan langkah pengerjaan.",
    prompt:
      "Bantu saya memetakan ide aplikasi web produktivitas mahasiswa beserta daftar fitur MVP yang realistis.",
  },
];

export default function WelcomeMessage({ onSelect }) {
  return (
    <section className="welcome-area flex flex-1 flex-col overflow-y-auto px-5 py-6 sm:px-8">
      <div className="mx-auto flex w-full max-w-[840px] flex-1 flex-col justify-center">
        <div className="mb-8">
          <span className="inline-block rounded border border-[var(--border-color)] bg-[var(--card-bg)] px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)]">
            Sesi Baru · Multi-Mode Workspace
          </span>

          <h2 className="mt-3 text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
            Mulai diskusi terstruktur.
          </h2>

          <p className="mt-2 max-w-xl text-sm leading-6 text-[var(--text-secondary)]">
            Pilih salah satu topik awal di bawah atau ketik pertanyaanmu di kolom
            pesan untuk membuat sesi baru di backend NestJS.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {suggestions.map((item) => (
            <button
              key={item.title}
              type="button"
              onClick={() => onSelect(item.prompt, item.mode)}
              className="suggestion-card group flex flex-col justify-between rounded-lg border p-4 text-left"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-[var(--text-primary)]">
                    {item.title}
                  </span>
                  <span className="rounded border border-[var(--border-color)] bg-[var(--surface-bg)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-secondary)]">
                    {item.mode}
                  </span>
                </div>

                <p className="mt-1.5 text-xs leading-5 text-[var(--text-secondary)]">
                  {item.description}
                </p>
              </div>

              <span className="mt-4 text-xs font-semibold text-[var(--text-primary)] group-hover:underline">
                Gunakan prompt ini →
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
