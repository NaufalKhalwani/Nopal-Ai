
const suggestions = [
  {
    icon: "🎮",
    category: "GAME DESIGN",
    title: "Rancang ide game",
    description: "Temukan genre, mekanik, dan konsep gameplay.",
    prompt: "Bantu saya merancang ide game yang unik untuk pemula, termasuk genre, core gameplay, mekanik utama, dan MVP.",
  },
  {
    icon: "</>",
    category: "PROGRAMMING",
    title: "Bantu coding game",
    description: "Pelajari scripting dan selesaikan bug.",
    prompt: "Bantu saya belajar membuat game dengan coding dari dasar. Jelaskan alur implementasi dan berikan contoh kode.",
  },
  {
    icon: "◈",
    category: "GAME ENGINE",
    title: "Pilih game engine",
    description: "Bandingkan Unity, Godot, dan Roblox Studio.",
    prompt: "Bandingkan Unity, Godot, dan Roblox Studio untuk mahasiswa pemula berdasarkan bahasa pemrograman, kesulitan, biaya, dan jenis game.",
  },
  {
    icon: "⚙",
    category: "DEBUGGING",
    title: "Perbaiki bug",
    description: "Analisis error dan cari solusinya.",
    prompt: "Jelaskan cara melakukan debugging game secara sistematis, mulai dari membaca error sampai menguji perbaikannya.",
  },
];

function GameCharacter() {
  return (
    <div className="character-stage relative mx-auto mb-1 flex h-[190px] w-[260px] items-center justify-center">
      <div className="character-glow absolute inset-8 rounded-full bg-blue-500/20 blur-3xl" />

      <div className="absolute h-36 w-44 rotate-[-12deg] rounded-[30px] border border-blue-400/20 bg-gradient-to-br from-sky-400 via-blue-600 to-indigo-800 shadow-2xl shadow-blue-600/20" />

      <div className="relative mt-5 flex flex-col items-center">
        <div className="relative z-10 flex h-[78px] w-[76px] items-center justify-center rounded-[16px] border-4 border-[#26344a] bg-[#f0bd91] shadow-xl">
          <div className="absolute -top-5 h-8 w-[82px] rounded-t-[18px] border-b-4 border-[#172033] bg-[#172033]" />
          <div className="absolute top-[-8px] h-3 w-[72px] rounded-full bg-[#26344a]" />
          <div className="absolute left-4 top-7 h-3 w-2 rounded-full bg-[#182033]" />
          <div className="absolute right-4 top-7 h-3 w-2 rounded-full bg-[#182033]" />
          <div className="absolute top-[47px] h-2 w-6 rounded-b-full border-b-2 border-[#78452f]" />
        </div>

        <div className="relative -mt-1 flex h-[65px] w-[104px] items-center justify-center rounded-t-[17px] rounded-b-md border-x-2 border-[#26344a] bg-[#172033] shadow-lg">
          <div className="flex h-9 w-9 rotate-45 items-center justify-center border-4 border-white">
            <span className="h-2 w-2 bg-white" />
          </div>
          <div className="absolute -right-5 -top-5 h-9 w-7 rotate-[-20deg] rounded-lg bg-[#f0bd91]" />
        </div>
      </div>

      <span className="absolute right-2 top-9 rounded-lg border border-[var(--border-color)] bg-[var(--card-bg)] px-3 py-2 text-[10px] font-bold tracking-widest text-blue-500 shadow-lg">
        CREATE
      </span>

      <span className="absolute bottom-5 left-1 rounded-lg border border-[var(--border-color)] bg-[var(--card-bg)] px-3 py-2 text-[10px] font-bold tracking-widest text-[var(--text-secondary)] shadow-lg">
        PLAY
      </span>
    </div>
  );
}

export default function WelcomeMessage({ onSelect }) {
  return (
    <section className="welcome-area flex flex-1 flex-col overflow-y-auto px-5 py-5 sm:px-8 sm:py-7">
      <div className="mx-auto flex w-full max-w-[880px] flex-1 flex-col justify-center">
        <GameCharacter />

        <div className="mb-8 text-center">
          <p className="mb-3 text-[10px] font-bold tracking-[0.24em] text-blue-600 dark:text-blue-400 sm:text-xs">
            YOUR GAME DEVELOPMENT PARTNER
          </p>

          <h2 className="text-3xl font-extrabold leading-tight tracking-tight text-[var(--text-primary)] sm:text-[42px]">
            Turn your ideas into
            <br />
            <span className="text-blue-600 dark:text-blue-400">
              playable worlds.
            </span>
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-[var(--text-secondary)] sm:text-base">
            Halo! Saya Nopal-AI. Mari rancang gameplay, pelajari scripting,
            pilih game engine, dan kembangkan game impianmu selangkah demi selangkah.
          </p>
        </div>

        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
            Mulai dari sini
          </h3>
          <span className="text-[11px] text-[var(--text-muted)]">
            Pilih topik
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {suggestions.map((item) => (
            <button
              key={item.title}
              type="button"
              onClick={() => onSelect(item.prompt)}
              className="suggestion-card group flex min-h-[126px] items-start gap-4 rounded-2xl border p-4 text-left transition duration-200 hover:-translate-y-0.5 hover:border-blue-500/60 hover:shadow-lg hover:shadow-blue-500/5 sm:p-5"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[var(--border-color)] bg-[var(--surface-bg)] text-lg font-bold text-blue-600 dark:text-blue-400">
                {item.icon}
              </span>

              <span className="min-w-0 flex-1">
                <span className="block text-[9px] font-bold tracking-[0.15em] text-blue-600 dark:text-blue-400">
                  {item.category}
                </span>

                <span className="mt-1 block text-sm font-bold text-[var(--text-primary)]">
                  {item.title}
                </span>

                <span className="mt-1.5 block text-xs leading-5 text-[var(--text-secondary)]">
                  {item.description}
                </span>
              </span>

              <span className="mt-1 text-lg text-[var(--text-muted)] transition group-hover:translate-x-1 group-hover:text-blue-500">
                →
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
