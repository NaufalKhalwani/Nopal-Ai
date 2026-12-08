import { useEffect, useRef, useState } from "react";

export function SplitText({ text, className = "", delayStep = 55 }) {
  const words = text.split(" ");

  return (
    <span className={className} aria-label={text}>
      {words.map((word, index) => (
        <span
          key={`${word}-${index}`}
          aria-hidden="true"
          className="rb-split-word"
          style={{ animationDelay: `${index * delayStep}ms` }}
        >
          {word}
          {index < words.length - 1 ? "\u00A0" : ""}
        </span>
      ))}
    </span>
  );
}

export function BlurText({ text, className = "", delayStep = 45 }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const words = text.split(" ");

  return (
    <span ref={ref} className={className} aria-label={text}>
      {words.map((word, index) => (
        <span
          key={`${word}-${index}`}
          aria-hidden="true"
          className="inline-block transition-all duration-500 ease-out"
          style={{
            transitionDelay: `${index * delayStep}ms`,
            opacity: visible ? 1 : 0,
            transform: visible ? "translateY(0)" : "translateY(14px)",
            filter: visible ? "blur(0px)" : "blur(6px)",
          }}
        >
          {word}
          {index < words.length - 1 ? "\u00A0" : ""}
        </span>
      ))}
    </span>
  );
}

export function RotatingText({ words, interval = 2400, className = "" }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!words || words.length <= 1) return undefined;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % words.length);
    }, interval);
    return () => clearInterval(timer);
  }, [words, interval]);

  return (
    <span className={`inline-flex overflow-hidden align-bottom ${className}`}>
      <span key={words[index]} className="rb-rotate-word">
        {words[index]}
      </span>
    </span>
  );
}

export function DecryptedText({ text, className = "" }) {
  const [display, setDisplay] = useState(text);
  const frameRef = useRef(null);

  function triggerScramble() {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    let iteration = 0;

    if (frameRef.current) clearInterval(frameRef.current);
    frameRef.current = setInterval(() => {
      setDisplay(
        text
          .split("")
          .map((char, idx) => {
            if (char === " ") return " ";
            if (idx < iteration) return text[idx];
            return chars[Math.floor(Math.random() * chars.length)];
          })
          .join("")
      );
      iteration += 0.6;
      if (iteration >= text.length) {
        clearInterval(frameRef.current);
        setDisplay(text);
      }
    }, 28);
  }

  useEffect(() => {
    setDisplay(text);
    return () => {
      if (frameRef.current) clearInterval(frameRef.current);
    };
  }, [text]);

  return (
    <span
      onMouseEnter={triggerScramble}
      className={`inline-block cursor-default ${className}`}
    >
      {display}
    </span>
  );
}

export function ShinyText({ children, className = "" }) {
  return <span className={`rb-shiny-text ${className}`}>{children}</span>;
}

export function StarBorder({ children, className = "" }) {
  return (
    <div className={`rb-star-border ${className}`}>
      <span aria-hidden="true" className="rb-star-border-beam" />
      <div className="relative z-10 w-full">{children}</div>
    </div>
  );
}

export function AnimatedContent({
  children,
  delay = 0,
  distance = 22,
  className = "",
}) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`transition-all duration-700 ease-out ${className}`}
      style={{
        transitionDelay: `${delay}ms`,
        opacity: visible ? 1 : 0,
        transform: visible ? "translate3d(0,0,0)" : `translate3d(0,${distance}px,0)`,
      }}
    >
      {children}
    </div>
  );
}

export function Aurora({ isDark }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <div
        className="rb-aurora-blob-1 absolute -top-24 left-1/4 h-72 w-[34rem] rounded-full blur-3xl"
        style={{
          background: isDark
            ? "radial-gradient(circle, rgba(59,130,246,0.22) 0%, transparent 70%)"
            : "radial-gradient(circle, rgba(37,99,235,0.14) 0%, transparent 70%)",
        }}
      />
      <div
        className="rb-aurora-blob-2 absolute -bottom-24 right-1/6 h-72 w-[30rem] rounded-full blur-3xl"
        style={{
          background: isDark
            ? "radial-gradient(circle, rgba(14,165,233,0.18) 0%, transparent 70%)"
            : "radial-gradient(circle, rgba(14,165,233,0.12) 0%, transparent 70%)",
        }}
      />
    </div>
  );
}

export function ClickSpark({ children }) {
  const canvasRef = useRef(null);
  const sparksRef = useRef([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reducedMotion) return undefined;

    let rafId = 0;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function draw(now) {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      const accent =
        getComputedStyle(document.documentElement)
          .getPropertyValue("--accent")
          .trim() || "#2563eb";

      sparksRef.current = sparksRef.current.filter((spark) => {
        const elapsed = now - spark.start;
        const progress = elapsed / 420;
        if (progress >= 1) return false;

        const eased = 1 - Math.pow(1 - progress, 3);
        const dist = eased * 24;
        const length = 9 * (1 - eased);
        const x1 = spark.x + Math.cos(spark.angle) * dist;
        const y1 = spark.y + Math.sin(spark.angle) * dist;
        const x2 = spark.x + Math.cos(spark.angle) * (dist + length);
        const y2 = spark.y + Math.sin(spark.angle) * (dist + length);

        ctx.strokeStyle = accent;
        ctx.globalAlpha = 1 - progress;
        ctx.lineWidth = 2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        return true;
      });

      ctx.globalAlpha = 1;
      rafId = requestAnimationFrame(draw);
    }

    function onClick(event) {
      const count = 8;
      const now = performance.now();
      for (let i = 0; i < count; i++) {
        sparksRef.current.push({
          x: event.clientX,
          y: event.clientY,
          angle: (Math.PI * 2 * i) / count,
          start: now,
        });
      }
    }

    resize();
    rafId = requestAnimationFrame(draw);
    window.addEventListener("resize", resize);
    window.addEventListener("click", onClick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("click", onClick);
    };
  }, []);

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-50"
      />
      {children}
    </>
  );
}

export function TiltedSpotlightCard({
  children,
  className = "",
  maxTilt = 6,
}) {
  const cardRef = useRef(null);
  const [state, setState] = useState({
    x: 0,
    y: 0,
    rotateX: 0,
    rotateY: 0,
    active: false,
  });

  function handleMouseMove(event) {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotateX = ((y - centerY) / centerY) * -maxTilt;
    const rotateY = ((x - centerX) / centerX) * maxTilt;

    setState({ x, y, rotateX, rotateY, active: true });
  }

  function handleMouseLeave() {
    setState((prev) => ({
      ...prev,
      rotateX: 0,
      rotateY: 0,
      active: false,
    }));
  }

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`relative overflow-hidden ${className}`}
      style={{
        transform: `perspective(900px) rotateX(${state.rotateX}deg) rotateY(${state.rotateY}deg) scale3d(${state.active ? 1.015 : 1}, ${state.active ? 1.015 : 1}, 1)`,
        transition: state.active
          ? "transform 90ms ease-out"
          : "transform 340ms cubic-bezier(0.22, 1, 0.36, 1)",
        willChange: "transform",
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: state.active ? 1 : 0,
          background: `radial-gradient(360px circle at ${state.x}px ${state.y}px, var(--spotlight-color), transparent 70%)`,
        }}
      />
      <div className="relative z-10 flex h-full flex-col justify-between">
        {children}
      </div>
    </div>
  );
}

export function Magnet({ children, strength = 0.22, className = "" }) {
  const wrapRef = useRef(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  function handleMouseMove(event) {
    const rect = wrapRef.current?.getBoundingClientRect();
    if (!rect) return;
    const relX = event.clientX - (rect.left + rect.width / 2);
    const relY = event.clientY - (rect.top + rect.height / 2);
    setOffset({ x: relX * strength, y: relY * strength });
  }

  return (
    <div
      ref={wrapRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setOffset({ x: 0, y: 0 })}
      className={`inline-block ${className}`}
      style={{
        transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`,
        transition:
          offset.x === 0 && offset.y === 0
            ? "transform 320ms cubic-bezier(0.22, 1, 0.36, 1)"
            : "transform 80ms linear",
      }}
    >
      {children}
    </div>
  );
}

export function FloatingDock({ items }) {
  const [hoveredIdx, setHoveredIdx] = useState(null);

  return (
    <div className="pointer-events-none fixed bottom-5 left-1/2 z-40 hidden -translate-x-1/2 md:block">
      <div
        onMouseLeave={() => setHoveredIdx(null)}
        className="pointer-events-auto flex items-end gap-1.5 rounded-2xl border border-[var(--border-color)] bg-[var(--card-bg)] px-2.5 py-2 shadow-[0_10px_30px_rgba(0,0,0,0.12)]"
      >
        {items.map((item, idx) => {
          const dist = hoveredIdx === null ? 99 : Math.abs(hoveredIdx - idx);
          const scale = dist === 0 ? 1.18 : dist === 1 ? 1.07 : 1;
          const lift = dist === 0 ? -5 : dist === 1 ? -2 : 0;

          return (
            <button
              key={item.label}
              type="button"
              onMouseEnter={() => setHoveredIdx(idx)}
              onClick={item.onClick}
              style={{
                transform: `translateY(${lift}px) scale(${scale})`,
                transition: "transform 180ms cubic-bezier(0.22, 1, 0.36, 1)",
              }}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
                item.primary
                  ? "bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)]"
                  : "bg-[var(--surface-bg)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function PromptMarquee({ items, direction = "left", onSelect }) {
  const repeated = [...items, ...items];
  const trackClass =
    direction === "right" ? "rb-marquee-track-right" : "rb-marquee-track-left";

  return (
    <div className="rb-marquee-wrap overflow-hidden py-1.5">
      <div className={`${trackClass} gap-3`}>
        {repeated.map((item, idx) => (
          <button
            key={`${item.label}-${idx}`}
            type="button"
            onClick={() => onSelect(item.prompt, item.mode)}
            className="flex shrink-0 items-center gap-2.5 rounded-lg border border-[var(--border-color)] bg-[var(--card-bg)] px-4 py-2.5 text-left text-xs font-medium text-[var(--text-secondary)] transition-all hover:-translate-y-0.5 hover:border-[var(--accent)] hover:text-[var(--text-primary)]"
          >
            <span className="font-semibold text-[var(--accent)]">
              {item.tag}
            </span>
            <span className="whitespace-nowrap">{item.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export function DotGrid({ isDark }) {
  const canvasRef = useRef(null);
  const pointerRef = useRef({ x: -9999, y: -9999 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const gap = 26;
    const radius = 140;
    let rafId = 0;

    function resize() {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = parent.clientWidth;
      const height = parent.clientHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function draw() {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      ctx.clearRect(0, 0, width, height);

      const baseColor = isDark
        ? "rgba(148, 163, 184, 0.16)"
        : "rgba(15, 23, 42, 0.12)";
      const activeColor = isDark
        ? "rgba(59, 130, 246, 0.65)"
        : "rgba(29, 78, 216, 0.55)";

      const px = pointerRef.current.x;
      const py = pointerRef.current.y;

      for (let y = gap / 2; y < height; y += gap) {
        for (let x = gap / 2; x < width; x += gap) {
          const dx = x - px;
          const dy = y - py;
          const dist = Math.hypot(dx, dy);

          if (!reducedMotion && dist < radius) {
            const factor = 1 - dist / radius;
            const dotSize = 1.2 + factor * 1.9;
            ctx.fillStyle = activeColor;
            ctx.beginPath();
            ctx.arc(x, y, dotSize, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.fillStyle = baseColor;
            ctx.beginPath();
            ctx.arc(x, y, 1.15, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      if (!reducedMotion) {
        rafId = requestAnimationFrame(draw);
      }
    }

    function onMove(event) {
      const rect = canvas.getBoundingClientRect();
      pointerRef.current = {
        x: event.clientX - rect.left,
        y: event.clientY - rect.top,
      };
    }

    function onLeave() {
      pointerRef.current = { x: -9999, y: -9999 };
    }

    resize();
    draw();

    window.addEventListener("resize", resize);
    const parent = canvas.parentElement;
    parent?.addEventListener("mousemove", onMove);
    parent?.addEventListener("mouseleave", onLeave);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      parent?.removeEventListener("mousemove", onMove);
      parent?.removeEventListener("mouseleave", onLeave);
    };
  }, [isDark]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
