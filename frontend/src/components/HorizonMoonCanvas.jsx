import { useEffect, useRef } from "react";

function hash2D(x, y) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function smoothNoise(x, y) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);

  const a = hash2D(ix, iy);
  const b = hash2D(ix + 1, iy);
  const c = hash2D(ix, iy + 1);
  const d = hash2D(ix + 1, iy + 1);

  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function fbm3(x, y) {
  let value = 0;
  let amp = 0.52;
  let freq = 1;
  for (let i = 0; i < 3; i += 1) {
    value += amp * smoothNoise(x * freq, y * freq);
    freq *= 2.08;
    amp *= 0.48;
  }
  return value;
}

function buildLunarReliefTexture(isDark) {
  const tw = 420;
  const th = 180;
  const off = document.createElement("canvas");
  off.width = tw;
  off.height = th;
  const ctx = off.getContext("2d");
  if (!ctx) return off;

  const img = ctx.createImageData(tw, th);
  const data = img.data;

  for (let y = 0; y < th; y += 1) {
    const ny = y / th;
    // Fade relief smoothly so it lives only inside the sunlit upper band
    const bandMask = Math.pow(Math.max(0, 1 - ny * 1.15), 1.6);
    for (let x = 0; x < tw; x += 1) {
      const nx = x / tw;
      // Gently curve sampling coordinates along spherical longitude
      const lonCurve = (nx - 0.5) * (1 + ny * 0.42);
      const n = fbm3(lonCurve * 6.5 + 3.1, ny * 4.4 + 1.7);
      const fine = smoothNoise(lonCurve * 22 + 9.4, ny * 14 + 4.2);
      const shade = n * 0.78 + fine * 0.22;

      const idx = (y * tw + x) * 4;
      if (isDark) {
        data[idx] = Math.round(135 + shade * 85);
        data[idx + 1] = Math.round(175 + shade * 68);
        data[idx + 2] = 255;
        data[idx + 3] = Math.round(Math.max(0, shade - 0.36) * 140 * bandMask);
      } else {
        data[idx] = Math.round(190 + shade * 55);
        data[idx + 1] = Math.round(215 + shade * 38);
        data[idx + 2] = 255;
        data[idx + 3] = Math.round(Math.max(0, shade - 0.34) * 110 * bandMask);
      }
    }
  }

  ctx.putImageData(img, 0, 0);
  return off;
}

function createStarfield(count, width, height) {
  const stars = [];
  for (let i = 0; i < count; i += 1) {
    const rx = hash2D(i * 1.7, 13.3);
    const ry = hash2D(i * 2.9, 41.7);
    const rs = hash2D(i * 3.1, 79.1);
    stars.push({
      x: rx * width,
      y: ry * (height * 0.72),
      r: rs > 0.86 ? 1.15 : 0.65,
      alpha: 0.14 + rs * 0.42,
      speed: 0.5 + rs * 1.2,
      phase: rx * Math.PI * 2,
    });
  }
  return stars;
}

export default function HorizonMoonCanvas({ isDark }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const parent = canvas.parentElement;
    if (!parent) return undefined;

    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let radius = 0;
    let baseCx = 0;
    let apexY = 0;
    let baseCy = 0;
    let reliefTex = null;
    let stars = [];
    let pointerX = 0;
    let pointerY = 0;
    let smoothX = 0;
    let smoothY = 0;
    let rafId = 0;

    function rebuild() {
      const rect = parent.getBoundingClientRect();
      width = Math.max(320, Math.round(rect.width));
      height = Math.max(540, Math.round(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      apexY = Math.round(height * 0.68);
      radius = Math.max(width * 0.68, 620);
      baseCx = width / 2;
      baseCy = apexY + radius;

      if (!reliefTex) {
        reliefTex = buildLunarReliefTexture(isDark);
      }
      stars = createStarfield(isDark ? 68 : 26, width, height);
    }

    function drawFrame(nowMs) {
      const t = nowMs * 0.001;
      smoothX += (pointerX - smoothX) * 0.045;
      smoothY += (pointerY - smoothY) * 0.045;

      const ox = smoothX * 8;
      const oy = smoothY * 3.5;
      const cx = baseCx + ox;
      const cy = baseCy + oy;
      const currentApexY = apexY + oy;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      // Subtle micro-stars strictly in upper sky with gentle fade toward top edge
      for (const star of stars) {
        const edgeFade = Math.min(1, star.y / 80);
        const twinkle = prefersReducedMotion
          ? 1
          : 0.7 + 0.3 * Math.sin(t * star.speed + star.phase);
        const alpha = star.alpha * edgeFade * twinkle;
        if (alpha <= 0.02) continue;

        ctx.fillStyle = isDark
          ? `rgba(219, 234, 254, ${alpha.toFixed(3)})`
          : `rgba(29, 78, 216, ${(alpha * 0.24).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(star.x - smoothX * 4, star.y, star.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 1. Wide optical atmospheric corona (fades to zero well inside canvas bounds)
      const pulse = prefersReducedMotion ? 1 : 0.97 + 0.03 * Math.sin(t * 0.9);
      const maxGlowRx = Math.min(width * 0.56, 680) * pulse;
      const maxGlowRy = Math.max(190, Math.min(currentApexY * 0.82, 310)) * pulse;

      ctx.save();
      ctx.translate(cx, currentApexY + 26);
      ctx.scale(1, maxGlowRy / maxGlowRx);
      const coronaGrad = ctx.createRadialGradient(0, 0, 12, 0, 0, maxGlowRx);
      if (isDark) {
        coronaGrad.addColorStop(0, "rgba(191, 219, 254, 0.42)");
        coronaGrad.addColorStop(0.24, "rgba(59, 130, 246, 0.3)");
        coronaGrad.addColorStop(0.55, "rgba(29, 78, 216, 0.1)");
        coronaGrad.addColorStop(1, "rgba(10, 12, 16, 0)");
      } else {
        coronaGrad.addColorStop(0, "rgba(59, 130, 246, 0.22)");
        coronaGrad.addColorStop(0.32, "rgba(37, 99, 235, 0.11)");
        coronaGrad.addColorStop(0.65, "rgba(147, 197, 253, 0.04)");
        coronaGrad.addColorStop(1, "rgba(250, 250, 249, 0)");
      }
      ctx.fillStyle = coronaGrad;
      ctx.beginPath();
      ctx.arc(0, 0, maxGlowRx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 2. Clipped planetary sphere with smooth volumetric shading + fBM lunar relief
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.clip();

      const bodyGrad = ctx.createRadialGradient(
        cx,
        currentApexY - radius * 0.02,
        radius * 0.02,
        cx,
        currentApexY + radius * 0.24,
        radius * 0.72
      );

      if (isDark) {
        bodyGrad.addColorStop(0, "#1e3a8a");
        bodyGrad.addColorStop(0.16, "#172554");
        bodyGrad.addColorStop(0.38, "#0c1326");
        bodyGrad.addColorStop(0.68, "#070a12");
        bodyGrad.addColorStop(1, "#05070d");
      } else {
        bodyGrad.addColorStop(0, "#93c5fd");
        bodyGrad.addColorStop(0.12, "#3b82f6");
        bodyGrad.addColorStop(0.34, "#1e3a8a");
        bodyGrad.addColorStop(0.62, "#172554");
        bodyGrad.addColorStop(1, "#0f172a");
      }
      ctx.fillStyle = bodyGrad;
      ctx.fillRect(0, Math.max(0, currentApexY - 4), width, height);

      // Subtle atmospheric inner limb scatter hugging top edge
      const innerRimGrad = ctx.createRadialGradient(
        cx,
        cy,
        radius * 0.9,
        cx,
        cy,
        radius
      );
      if (isDark) {
        innerRimGrad.addColorStop(0, "rgba(59, 130, 246, 0)");
        innerRimGrad.addColorStop(0.68, "rgba(59, 130, 246, 0.22)");
        innerRimGrad.addColorStop(0.92, "rgba(147, 197, 253, 0.45)");
        innerRimGrad.addColorStop(1, "rgba(239, 246, 255, 0.78)");
      } else {
        innerRimGrad.addColorStop(0, "rgba(37, 99, 235, 0)");
        innerRimGrad.addColorStop(0.65, "rgba(96, 165, 250, 0.28)");
        innerRimGrad.addColorStop(0.92, "rgba(219, 234, 254, 0.65)");
        innerRimGrad.addColorStop(1, "rgba(255, 255, 255, 0.92)");
      }
      ctx.fillStyle = innerRimGrad;
      ctx.fillRect(0, Math.max(0, currentApexY - 4), width, height);

      // Composite soft fBM lunar surface texture inside sunlit upper cap
      if (reliefTex) {
        ctx.save();
        ctx.globalAlpha = isDark ? 0.46 : 0.38;
        ctx.globalCompositeOperation = "screen";
        const texWidth = Math.min(width * 1.08, 1280);
        const texHeight = Math.round(height - currentApexY + 24);
        ctx.drawImage(
          reliefTex,
          cx - texWidth / 2,
          currentApexY - 4,
          texWidth,
          Math.max(120, texHeight)
        );
        ctx.restore();
      }

      // Soft lateral darkening so the sides taper smoothly into the horizon
      const sideMask = ctx.createLinearGradient(0, 0, width, 0);
      if (isDark) {
        sideMask.addColorStop(0, "rgba(10, 12, 16, 0.94)");
        sideMask.addColorStop(0.24, "rgba(10, 12, 16, 0.18)");
        sideMask.addColorStop(0.5, "rgba(10, 12, 16, 0)");
        sideMask.addColorStop(0.76, "rgba(10, 12, 16, 0.18)");
        sideMask.addColorStop(1, "rgba(10, 12, 16, 0.94)");
      } else {
        sideMask.addColorStop(0, "rgba(250, 250, 249, 0.92)");
        sideMask.addColorStop(0.22, "rgba(250, 250, 249, 0.14)");
        sideMask.addColorStop(0.5, "rgba(250, 250, 249, 0)");
        sideMask.addColorStop(0.78, "rgba(250, 250, 249, 0.14)");
        sideMask.addColorStop(1, "rgba(250, 250, 249, 0.92)");
      }
      ctx.fillStyle = sideMask;
      ctx.fillRect(0, Math.max(0, currentApexY - 4), width, height);

      ctx.restore();

      // 3. Razor-crisp optical rim arc fading cleanly to 0 at edges
      const span = Math.min(Math.PI * 0.24, Math.asin(Math.min(0.95, (width * 0.49) / radius)));
      const arcGrad = ctx.createLinearGradient(
        cx - Math.sin(span) * radius,
        currentApexY,
        cx + Math.sin(span) * radius,
        currentApexY
      );
      if (isDark) {
        arcGrad.addColorStop(0, "rgba(59, 130, 246, 0)");
        arcGrad.addColorStop(0.2, "rgba(96, 165, 250, 0.45)");
        arcGrad.addColorStop(0.5, "rgba(239, 246, 255, 0.95)");
        arcGrad.addColorStop(0.8, "rgba(96, 165, 250, 0.45)");
        arcGrad.addColorStop(1, "rgba(59, 130, 246, 0)");
      } else {
        arcGrad.addColorStop(0, "rgba(37, 99, 235, 0)");
        arcGrad.addColorStop(0.2, "rgba(59, 130, 246, 0.55)");
        arcGrad.addColorStop(0.5, "rgba(255, 255, 255, 0.98)");
        arcGrad.addColorStop(0.8, "rgba(59, 130, 246, 0.55)");
        arcGrad.addColorStop(1, "rgba(37, 99, 235, 0)");
      }

      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, radius, -Math.PI / 2 - span, -Math.PI / 2 + span);
      ctx.strokeStyle = arcGrad;
      ctx.lineWidth = isDark ? 1.8 : 2;
      ctx.shadowColor = isDark
        ? "rgba(147, 197, 253, 0.85)"
        : "rgba(37, 99, 235, 0.42)";
      ctx.shadowBlur = isDark ? 16 : 10;
      ctx.stroke();
      ctx.restore();

      // 4. Clean bottom transition into page background so capability row stays sharp
      const bottomFadeStart = height * 0.78;
      const bottomGrad = ctx.createLinearGradient(0, bottomFadeStart, 0, height);
      if (isDark) {
        bottomGrad.addColorStop(0, "rgba(10, 12, 16, 0)");
        bottomGrad.addColorStop(0.65, "rgba(10, 12, 16, 0.78)");
        bottomGrad.addColorStop(1, "rgba(10, 12, 16, 1)");
      } else {
        bottomGrad.addColorStop(0, "rgba(250, 250, 249, 0)");
        bottomGrad.addColorStop(0.62, "rgba(250, 250, 249, 0.82)");
        bottomGrad.addColorStop(1, "rgba(250, 250, 249, 1)");
      }
      ctx.fillStyle = bottomGrad;
      ctx.fillRect(0, bottomFadeStart, width, height - bottomFadeStart);

      if (!prefersReducedMotion) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    }

    function handlePointerMove(event) {
      const rect = parent.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      pointerX = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
      pointerY = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
    }

    function handlePointerLeave() {
      pointerX = 0;
      pointerY = 0;
    }

    reliefTex = buildLunarReliefTexture(isDark);
    rebuild();
    drawFrame(performance.now());

    const observer = new ResizeObserver(() => {
      rebuild();
      if (prefersReducedMotion) {
        drawFrame(performance.now());
      }
    });
    observer.observe(parent);

    parent.addEventListener("pointermove", handlePointerMove, { passive: true });
    parent.addEventListener("pointerleave", handlePointerLeave);

    return () => {
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
      parent.removeEventListener("pointermove", handlePointerMove);
      parent.removeEventListener("pointerleave", handlePointerLeave);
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
