import { useEffect, useRef, useState } from "react";

const SCENES = [
  {
    topic: "Ngoding",
    question: "Kenapa kode async ini masih error?",
    answer: "Tambahkan await sebelum response.json() dan cek response.ok.",
  },
  {
    topic: "Belajar",
    question: "Bantu rangkum materi struktur data dong",
    answer: "Stack memakai LIFO (tumpukan), Queue memakai FIFO (antrean).",
  },
  {
    topic: "Menulis",
    question: "Rapikan pembuka email magang ini ya",
    answer: "Sebut posisi, satu proyek relevan, lalu tutup dengan ajakan singkat.",
  },
  {
    topic: "Ide Baru",
    question: "Kasih ide proyek web untuk 2 minggu",
    answer: "Coba pelacak kebiasaan belajar dengan ringkasan progres mingguan.",
  },
];

export default function HeroThinkingScene({ isDark, onTryPrompt }) {
  const containerRef = useRef(null);
  const [sceneIndex, setSceneIndex] = useState(0);
  const [typedCount, setTypedCount] = useState(0);
  const [showReply, setShowReply] = useState(false);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  const current = SCENES[sceneIndex];

  useEffect(() => {
    setTypedCount(0);
    setShowReply(false);

    const textLen = current.question.length;
    let charIdx = 0;
    let replyTimer;
    let nextTimer;

    const typeTimer = setInterval(() => {
      charIdx += 1;
      setTypedCount(charIdx);

      if (charIdx >= textLen) {
        clearInterval(typeTimer);
        replyTimer = setTimeout(() => setShowReply(true), 320);
        nextTimer = setTimeout(() => {
          setSceneIndex((prev) => (prev + 1) % SCENES.length);
        }, 3600);
      }
    }, 46);

    return () => {
      clearInterval(typeTimer);
      clearTimeout(replyTimer);
      clearTimeout(nextTimer);
    };
  }, [sceneIndex, current.question]);

  function handleMouseMove(event) {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const nx = (event.clientX - rect.left) / rect.width - 0.5;
    const ny = (event.clientY - rect.top) / rect.height - 0.5;
    setParallax({ x: nx * 16, y: ny * 12 });
  }

  function handleMouseLeave() {
    setParallax({ x: 0, y: 0 });
  }

  const typedQuestion = current.question.slice(0, typedCount);

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative mx-auto w-full max-w-lg select-none"
    >
      <div className="relative aspect-[4/3.6] w-full overflow-hidden rounded-2xl border border-[var(--border-color)] bg-[var(--card-bg)] p-5 sm:p-6">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background: isDark
              ? "radial-gradient(circle at 75% 25%, rgba(59,130,246,0.16), transparent 58%)"
              : "radial-gradient(circle at 75% 25%, rgba(29,78,216,0.09), transparent 58%)",
          }}
        />

        {/* Gelembung pertanyaan yang diketik langsung oleh karakter */}
        <div
          className="rb-float relative z-20 max-w-[82%]"
          style={{
            transform: `translate3d(${parallax.x * -0.5}px, ${parallax.y * -0.5}px, 0)`,
            transition: "transform 180ms ease-out",
          }}
        >
          <div className="rounded-2xl rounded-bl-sm bg-[var(--accent)] px-4 py-3 text-white shadow-[0_8px_24px_rgba(29,78,216,0.22)]">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-blue-100">
              Bertanya · {current.topic}
            </p>
            <p className="mt-1 min-h-[1.5rem] text-sm font-medium leading-snug">
              {typedQuestion}
              <span className="rb-caret ml-0.5 inline-block h-4 w-[2px] align-middle bg-white" />
            </p>
          </div>
        </div>

        {/* Kartu jawaban melayang dari Nopal-AI */}
        <div
          className="rb-float-alt relative z-20 ml-auto mt-3 max-w-[80%] transition-all duration-500"
          style={{
            opacity: showReply ? 1 : 0,
            transform: `translate3d(${parallax.x * 0.6}px, ${
              showReply ? parallax.y * 0.6 : 12
            }px, 0)`,
          }}
        >
          <button
            type="button"
            onClick={() => onTryPrompt?.(current.question)}
            className="w-full rounded-2xl rounded-br-sm border border-[var(--border-color)] bg-[var(--surface-bg)] px-4 py-3 text-left transition-colors hover:border-[var(--accent)]"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-display text-xs font-bold text-[var(--accent)]">
                Nopal.ai menjawab
              </span>
              <div className="flex items-end gap-[3px] h-3" aria-hidden="true">
                <span className="rb-wave h-full w-[2.5px] rounded-full bg-[var(--accent)]" />
                <span
                  className="rb-wave h-full w-[2.5px] rounded-full bg-[var(--accent)]"
                  style={{ animationDelay: "180ms" }}
                />
                <span
                  className="rb-wave h-full w-[2.5px] rounded-full bg-[var(--accent)]"
                  style={{ animationDelay: "360ms" }}
                />
              </div>
            </div>
            <p className="mt-1.5 text-xs leading-5 text-[var(--text-secondary)]">
              {current.answer}
            </p>
          </button>
        </div>

        {/* Ilustrasi karakter sedang duduk bertanya di laptop + inti Nopal-AI */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 z-10"
          style={{
            transform: `translate3d(${parallax.x * 0.3}px, ${parallax.y * 0.25}px, 0)`,
            transition: "transform 200ms ease-out",
          }}
        >
          <svg
            viewBox="0 0 460 190"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-full h-auto"
            aria-label="Ilustrasi seseorang sedang mengetik pertanyaan di laptop bersama asisten Nopal-AI"
          >
            {/* Garis meja */}
            <line
              x1="28"
              y1="162"
              x2="432"
              y2="162"
              stroke="var(--border-color)"
              strokeWidth="2"
              strokeLinecap="round"
            />

            {/* Koneksi sinyal halus dari laptop ke inti AI */}
            <path
              d="M210 122 C255 96, 295 96, 338 112"
              stroke="var(--accent)"
              strokeOpacity="0.45"
              strokeWidth="2"
              strokeDasharray="5 6"
            />

            {/* Karakter pengguna (editorial geometris) */}
            <g>
              {/* Bahu & badan */}
              <path
                d="M72 162 C74 126, 98 114, 126 114 C154 114, 174 128, 178 162 Z"
                fill="var(--surface-bg)"
                stroke="var(--border-color)"
                strokeWidth="2"
              />
              {/* Kerah baju aksen */}
              <path
                d="M114 116 L126 130 L138 116"
                stroke="var(--accent)"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Kepala */}
              <circle
                cx="126"
                cy="86"
                r="21"
                fill="var(--card-bg)"
                stroke="var(--text-primary)"
                strokeWidth="2"
              />
              {/* Rambut */}
              <path
                d="M105 84 C106 67, 120 60, 134 62 C145 64, 149 72, 147 82 C139 74, 118 73, 105 84 Z"
                fill="var(--text-primary)"
              />
              {/* Mata fokus ke layar */}
              <circle cx="133" cy="87" r="2" fill="var(--text-primary)" />
              <circle cx="141" cy="87" r="2" fill="var(--text-primary)" />
              {/* Lengan menuju keyboard */}
              <path
                d="M150 134 C166 140, 176 148, 186 154"
                stroke="var(--text-primary)"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            </g>

            {/* Laptop terbuka */}
            <g>
              <path
                d="M180 158 L244 158 L254 162 L172 162 Z"
                fill="var(--border-color)"
              />
              <path
                d="M192 114 L244 114 C247 114 249 116 249 119 L243 158 L186 158 L189 119 C189 116 190 114 192 114 Z"
                fill="var(--surface-bg)"
                stroke="var(--text-primary)"
                strokeWidth="2"
              />
              {/* Garis kode/teks menyala di layar */}
              <line
                x1="198"
                y1="128"
                x2="230"
                y2="128"
                stroke="var(--accent)"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <line
                x1="198"
                y1="137"
                x2="222"
                y2="137"
                stroke="var(--text-muted)"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <line
                x1="198"
                y1="145"
                x2="234"
                y2="145"
                stroke="var(--text-muted)"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </g>

            {/* Inti Asisten Nopal-AI berorbit di kanan */}
            <g transform="translate(366, 118)">
              <g className="rb-orbit">
                <circle
                  cx="0"
                  cy="0"
                  r="34"
                  stroke="var(--border-color)"
                  strokeWidth="1.5"
                  strokeDasharray="4 6"
                />
                <circle cx="34" cy="0" r="4" fill="var(--accent)" />
                <circle cx="-24" cy="-24" r="2.5" fill="#93C5FD" />
              </g>
              <rect
                x="-20"
                y="-20"
                width="40"
                height="40"
                rx="11"
                fill="var(--accent)"
              />
              <path
                d="M-9 10V-10H-4.5L4.5 3V-10H9V10H4.5L-4.5 -3V10H-9Z"
                fill="#FFFFFF"
              />
            </g>
          </svg>
        </div>
      </div>

      {/* Indikator topik aktif yang bisa diklik langsung */}
      <div className="mt-3 flex items-center justify-center gap-2">
        {SCENES.map((item, idx) => {
          const active = idx === sceneIndex;
          return (
            <button
              key={item.topic}
              type="button"
              onClick={() => setSceneIndex(idx)}
              className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                active
                  ? "bg-[var(--accent)] text-white"
                  : "text-[var(--text-muted)] hover:bg-[var(--surface-bg)] hover:text-[var(--text-primary)]"
              }`}
            >
              {item.topic}
            </button>
          );
        })}
      </div>
    </div>
  );
}
