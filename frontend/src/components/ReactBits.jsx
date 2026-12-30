import { useEffect, useRef, useState } from "react";

export function SplitText({ text, className = "", delayBase = 0 }) {
  const words = text.split(" ");
  return (
    <span className={className}>
      {words.map((word, index) => (
        <span
          key={`${word}-${index}`}
          className="rb-split-word mr-[0.26em] last:mr-0"
          style={{ animationDelay: `${delayBase + index * 65}ms` }}
        >
          {word}
        </span>
      ))}
    </span>
  );
}

export function BlurText({ text, className = "" }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <span
      ref={ref}
      className={`inline-block transition-all duration-700 ease-out ${
        visible
          ? "translate-y-0 opacity-100 blur-0"
          : "translate-y-3 opacity-0 blur-[6px]"
      } ${className}`}
    >
      {text}
    </span>
  );
}

export function SpotlightCard({
  children,
  className = "",
  onClick,
  as = "div",
  type = "button",
}) {
  const cardRef = useRef(null);

  function handleMove(event) {
    const node = cardRef.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    node.style.setProperty("--spot-x", `${event.clientX - rect.left}px`);
    node.style.setProperty("--spot-y", `${event.clientY - rect.top}px`);
  }

  const Tag = as;
  return (
    <Tag
      ref={cardRef}
      type={as === "button" ? type : undefined}
      onClick={onClick}
      onMouseMove={handleMove}
      className={`group relative overflow-hidden ${className}`}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background:
            "radial-gradient(260px circle at var(--spot-x, 50%) var(--spot-y, 50%), var(--spotlight-color), transparent 72%)",
        }}
      />
      <span className="relative z-10 flex h-full w-full flex-col justify-between">
        {children}
      </span>
    </Tag>
  );
}

export function Magnet({ children, strength = 0.2, className = "" }) {
  const ref = useRef(null);

  function handleMove(event) {
    const node = ref.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    const dx = (event.clientX - (rect.left + rect.width / 2)) * strength;
    const dy = (event.clientY - (rect.top + rect.height / 2)) * strength;
    node.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
  }

  function handleLeave() {
    if (ref.current) {
      ref.current.style.transform = "translate3d(0, 0, 0)";
    }
  }

  return (
    <span
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className={`inline-flex transition-transform duration-200 ease-out ${className}`}
    >
      {children}
    </span>
  );
}
