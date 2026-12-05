"use client";

import { useEffect, useRef } from "react";

/**
 * Background: the contour map of a loss surface, with gradient-descent runs.
 *
 * The surface is a seeded sum of Gaussian wells and bumps laid over the whole
 * document, so it never repeats. Contours are traced with marching squares for
 * the visible slice only, and the surface scrolls at a slower rate than the page
 * (parallax). The contours fade out behind the reading column.
 *
 * A handful of optimizer runs (gradient descent with momentum) start in the
 * margins. Each one traces its path from theta_0 into a minimum the first time it
 * scrolls into view, then stays drawn. There is no idle animation loop: frames
 * are only requested on scroll, resize, theme change, or while a run is drawing.
 * Under reduced motion every run is drawn complete.
 *
 * Gold theme layers (Dec 2026): a fixed CSS aura (.gold-aura) behind everything,
 * soft gold glows in the deepest basins, and a second canvas of sparkles: a glint
 * at every deep minimum plus fine twinkling gold dust. Only the sparkle canvas
 * animates (about 30 fps, paused while the tab is hidden, static under reduced
 * motion); the contour canvas still redraws only on scroll/resize/theme.
 */

type Well = { x: number; y: number; a: number; inv: number; r2: number };
type Run = { pts: Float32Array; minY: number; maxY: number; t0: number | null };

const PARALLAX = 0.55;
const STEP = 12;
const LEVELS = 22;
const CONTENT = 1152;
const DRAW_MS = 2600;

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function parseColor(value: string, fallback: [number, number, number]): [number, number, number] {
  const v = value.trim();
  const hex = v.match(/^#([0-9a-f]{6})$/i);
  if (hex) {
    const n = parseInt(hex[1], 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const nums = v.match(/\d+(\.\d+)?/g);
  if (nums && nums.length >= 3) return [+nums[0], +nums[1], +nums[2]];
  return fallback;
}

function field(wells: Well[], x: number, y: number) {
  let f = 0;
  for (const w of wells) {
    const dx = x - w.x;
    const dy = y - w.y;
    const d2 = dx * dx + dy * dy;
    if (d2 > w.r2) continue;
    f += w.a * Math.exp(-d2 * w.inv);
  }
  return f;
}

function gradient(wells: Well[], x: number, y: number): [number, number] {
  let gx = 0;
  let gy = 0;
  for (const w of wells) {
    const dx = x - w.x;
    const dy = y - w.y;
    const d2 = dx * dx + dy * dy;
    if (d2 > w.r2) continue;
    const k = -2 * w.inv * w.a * Math.exp(-d2 * w.inv);
    gx += k * dx;
    gy += k * dy;
  }
  return [gx, gy];
}

function buildWorld(width: number, height: number) {
  const rand = rng(20261205);
  const wells: Well[] = [];
  const add = (x: number, y: number, s: number, a: number) =>
    wells.push({ x, y, a, inv: 1 / (2 * s * s), r2: 9 * 2 * s * s });

  const count = Math.max(12, Math.min(220, Math.round((width * height) / 70_000)));
  for (let i = 0; i < count; i++) {
    const well = rand() < 0.68;
    add(rand() * width, rand() * height, 110 + rand() * 200, well ? -(0.6 + rand() * 0.9) : 0.35 + rand() * 0.7);
  }
  // A few broad features so there are no dead-flat regions between wells.
  for (let i = 0; i < Math.max(3, count / 7); i++) {
    add(rand() * width, rand() * height, 420 + rand() * 320, (rand() < 0.5 ? -1 : 1) * (0.25 + rand() * 0.35));
  }

  // Level range from a coarse sample of the whole surface.
  let lo = Infinity;
  let hi = -Infinity;
  for (let y = 0; y <= height; y += 36) {
    for (let x = 0; x <= width; x += 36) {
      const f = field(wells, x, y);
      if (f < lo) lo = f;
      if (f > hi) hi = f;
    }
  }

  // Optimizer runs: gradient descent with momentum from starts in the margins.
  const margin = (width - CONTENT) / 2;
  // Runs only live in the margins, never across the reading column.
  const target = margin >= 110 ? Math.max(3, Math.min(18, Math.round(height / 600))) : 0;
  const inContent = (px: number) => px > margin - 6 && px < width - margin + 6;
  const runs: Run[] = [];
  for (let attempt = 0; attempt < target * 40 && runs.length < target; attempt++) {
    const band = height / target;
    const sy = (runs.length + rand()) * band;
    const sx = rand() < 0.5 ? 18 + rand() * (margin - 36) : width - margin + 18 + rand() * (margin - 36);
    let x = sx;
    let y = sy;
    let vx = 0;
    let vy = 0;
    const pts: number[] = [x, y];
    let length = 0;
    for (let step = 0; step < 520; step++) {
      const [gx, gy] = gradient(wells, x, y);
      vx = 0.86 * vx - 130 * gx;
      vy = 0.86 * vy - 130 * gy;
      const speed = Math.hypot(vx, vy);
      if (speed > 6) {
        vx *= 6 / speed;
        vy *= 6 / speed;
      }
      x += vx;
      y += vy;
      if (inContent(x) || x < 8 || x > width - 8) break;
      length += Math.min(speed, 6);
      if (step % 3 === 0) pts.push(x, y);
      if (step > 25 && speed < 0.12) break;
    }
    if (inContent(x) || x < 8 || x > width - 8) continue;
    pts.push(x, y);
    if (length < 120 || length > 1400) continue;
    let minY = Infinity;
    let maxY = -Infinity;
    for (let i = 1; i < pts.length; i += 2) {
      minY = Math.min(minY, pts[i]);
      maxY = Math.max(maxY, pts[i]);
    }
    runs.push({ pts: Float32Array.from(pts), minY, maxY, t0: null });
  }

  // Glints at the deep minima, and fine dust everywhere.
  const glints = wells
    .filter((w) => w.a < -0.95)
    .map((w) => ({ x: w.x, y: w.y, size: 7 + rand() * 7, phase: rand() * Math.PI * 2, speed: 0.6 + rand() * 0.9 }));
  const dustCount = Math.max(60, Math.min(1600, Math.round((width * height) / 9000)));
  const dust = Array.from({ length: dustCount }, () => ({
    x: rand() * width,
    y: rand() * height,
    r: 0.7 + rand() * 1.2,
    phase: rand() * Math.PI * 2,
    speed: 0.4 + rand() * 1.4,
  }));

  return { wells, lo, hi, runs, glints, dust };
}

/** Four-point star centred on (x, y). */
function star(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  const k = r * 0.22;
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x + k, y - k, x + r, y);
  ctx.quadraticCurveTo(x + k, y + k, x, y + r);
  ctx.quadraticCurveTo(x - k, y + k, x - r, y);
  ctx.quadraticCurveTo(x - k, y - k, x, y - r);
  ctx.closePath();
}

/** Marching squares for one level over a sampled grid; appends segments to the current path. */
function traceLevel(ctx: CanvasRenderingContext2D, vals: Float32Array, cols: number, rows: number, level: number) {
  for (let j = 0; j < rows - 1; j++) {
    for (let i = 0; i < cols - 1; i++) {
      const a = vals[j * cols + i];
      const b = vals[j * cols + i + 1];
      const c = vals[(j + 1) * cols + i + 1];
      const d = vals[(j + 1) * cols + i];
      const idx = (a > level ? 8 : 0) | (b > level ? 4 : 0) | (c > level ? 2 : 0) | (d > level ? 1 : 0);
      if (idx === 0 || idx === 15) continue;
      const x = i * STEP;
      const y = j * STEP;
      const tx = x + (STEP * (level - a)) / (b - a);
      const ry = y + (STEP * (level - b)) / (c - b);
      const bx = x + (STEP * (level - d)) / (c - d);
      const ly = y + (STEP * (level - a)) / (d - a);
      const seg = (x1: number, y1: number, x2: number, y2: number) => {
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
      };
      switch (idx) {
        case 1:
        case 14:
          seg(x, ly, bx, y + STEP);
          break;
        case 2:
        case 13:
          seg(bx, y + STEP, x + STEP, ry);
          break;
        case 3:
        case 12:
          seg(x, ly, x + STEP, ry);
          break;
        case 4:
        case 11:
          seg(tx, y, x + STEP, ry);
          break;
        case 5:
          seg(tx, y, x + STEP, ry);
          seg(x, ly, bx, y + STEP);
          break;
        case 6:
        case 9:
          seg(tx, y, bx, y + STEP);
          break;
        case 7:
        case 8:
          seg(tx, y, x, ly);
          break;
        case 10:
          seg(tx, y, x, ly);
          seg(bx, y + STEP, x + STEP, ry);
          break;
      }
    }
  }
}

type RGB = [number, number, number];
const rgba = (c: RGB, a: number) => `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${a})`;

/** Fade a layer out behind the reading column (destination-out mask). */
function quietCenter(ctx: CanvasRenderingContext2D, width: number, height: number, strength: number) {
  ctx.globalCompositeOperation = "destination-out";
  const margin = (width - CONTENT) / 2;
  if (margin > 40) {
    const g = ctx.createLinearGradient(0, 0, width, 0);
    const edge = Math.max(0, margin - 40) / width;
    const inner = Math.min(0.5, (margin + 90) / width);
    g.addColorStop(0, "rgba(0,0,0,0)");
    g.addColorStop(edge, "rgba(0,0,0,0)");
    g.addColorStop(inner, `rgba(0,0,0,${strength})`);
    g.addColorStop(1 - inner, `rgba(0,0,0,${strength})`);
    g.addColorStop(1 - edge, "rgba(0,0,0,0)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
  } else {
    ctx.fillStyle = `rgba(0,0,0,${strength * 0.75})`;
  }
  ctx.fillRect(0, 0, width, height);
  ctx.globalCompositeOperation = "source-over";
}

export function LossLandscape() {
  const ref = useRef<HTMLCanvasElement | null>(null);
  const sparkRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    const sparkCanvas = sparkRef.current;
    const ctx = canvas?.getContext("2d");
    const sctx = sparkCanvas?.getContext("2d");
    if (!canvas || !ctx || !sparkCanvas || !sctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let docH = 0;
    let world = buildWorld(1, 1);
    let ink: RGB = [27, 23, 16];
    let gold: RGB = [212, 165, 55];
    let goldLight: RGB = [246, 227, 166];
    let goldDeep: RGB = [143, 104, 18];
    let dark = false;
    let mono = "ui-monospace, monospace";
    let frame = 0;
    let sparkFrame = 0;
    let lastSpark = 0;

    const readTheme = () => {
      const root = getComputedStyle(document.documentElement);
      ink = parseColor(root.getPropertyValue("--ink"), [27, 23, 16]);
      gold = parseColor(root.getPropertyValue("--gold-2"), [212, 165, 55]);
      goldLight = parseColor(root.getPropertyValue("--gold-1"), [246, 227, 166]);
      goldDeep = parseColor(root.getPropertyValue("--accent-text"), [143, 104, 18]);
      dark = document.documentElement.classList.contains("dark");
      const family = getComputedStyle(document.body).getPropertyValue("--font-mono").trim();
      mono = family ? `${family}, ui-monospace, monospace` : "ui-monospace, monospace";
    };

    const size = (c: HTMLCanvasElement) => {
      c.width = Math.round(width * dpr);
      c.height = Math.round(height * dpr);
      c.style.width = `${width}px`;
      c.style.height = `${height}px`;
    };

    const rebuild = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      size(canvas);
      size(sparkCanvas);
      docH = document.documentElement.scrollHeight;
      const previous = world.runs;
      world = buildWorld(width, (docH - height) * PARALLAX + height + 240);
      // Keep already-drawn runs drawn when the page height settles.
      world.runs.forEach((run, index) => {
        if (previous[index]?.t0 != null) run.t0 = 0;
      });
    };

    const draw = (now: number) => {
      frame = 0;
      const offset = window.scrollY * PARALLAX;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const local = world.wells.filter((w) => {
        const reach = Math.sqrt(w.r2);
        return w.y + reach > offset && w.y - reach < offset + height;
      });

      // Warm glow pooled in the deepest basins.
      for (const w of local) {
        if (w.a > -0.95) continue;
        const r = Math.sqrt(1 / (2 * w.inv)) * 1.3;
        const g = ctx.createRadialGradient(w.x, w.y - offset, 0, w.x, w.y - offset, r);
        g.addColorStop(0, rgba(goldLight, dark ? 0.1 : 0.42));
        g.addColorStop(0.5, rgba(gold, dark ? 0.04 : 0.1));
        g.addColorStop(1, rgba(gold, 0));
        ctx.fillStyle = g;
        ctx.fillRect(w.x - r, w.y - offset - r, r * 2, r * 2);
      }

      // Sample the visible slice of the surface and trace the contours.
      const cols = Math.ceil(width / STEP) + 2;
      const rows = Math.ceil(height / STEP) + 2;
      const vals = new Float32Array(cols * rows);
      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < cols; i++) vals[j * cols + i] = field(local, i * STEP, j * STEP + offset);
      }
      const { lo, hi } = world;
      const span = hi - lo || 1;
      const line: RGB = dark ? gold : goldDeep;
      const base = dark ? 0.11 : 0.13;
      for (let k = 0; k < LEVELS; k++) {
        const level = lo + ((k + 0.6) * span) / LEVELS;
        ctx.beginPath();
        traceLevel(ctx, vals, cols, rows, level);
        // Index contours (every 5th) are heavier; the deepest levels glow brighter.
        ctx.lineWidth = k % 5 === 0 ? 1.25 : 0.9;
        ctx.strokeStyle = k < 3 ? rgba(gold, dark ? 0.42 : 0.5) : rgba(line, k % 5 === 0 ? base * 1.9 : base);
        ctx.stroke();
      }

      quietCenter(ctx, width, height, 0.66);

      // Optimizer runs.
      let animating = false;
      ctx.font = `10px ${mono}`;
      for (const run of world.runs) {
        if (run.maxY < offset - 20 || run.minY > offset + height + 20) continue;
        if (run.t0 === null) run.t0 = now;
        const progress = reduced ? 1 : Math.min(1, (now - run.t0) / DRAW_MS);
        if (progress < 1) animating = true;
        const eased = 1 - Math.pow(1 - progress, 3);
        const count = Math.max(1, Math.floor((run.pts.length / 2) * eased));
        const pts = run.pts;

        ctx.save();
        ctx.shadowColor = rgba(goldLight, 0.9);
        ctx.shadowBlur = 6;
        ctx.setLineDash([3, 4]);
        ctx.strokeStyle = rgba(dark ? gold : goldDeep, 0.7);
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(pts[0], pts[1] - offset);
        for (let i = 1; i < count; i++) ctx.lineTo(pts[i * 2], pts[i * 2 + 1] - offset);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = rgba(gold, 0.85);
        for (let i = 6; i < count; i += 8) {
          ctx.beginPath();
          ctx.arc(pts[i * 2], pts[i * 2 + 1] - offset, 1.7, 0, Math.PI * 2);
          ctx.fill();
        }
        // Bright head while the run is still descending.
        if (progress < 1) {
          const hx = pts[(count - 1) * 2];
          const hy = pts[(count - 1) * 2 + 1] - offset;
          ctx.shadowBlur = 14;
          ctx.fillStyle = rgba(goldLight, 1);
          star(ctx, hx, hy, 6);
          ctx.fill();
        }
        ctx.restore();

        // theta_0: hollow start marker.
        ctx.strokeStyle = rgba(ink, 0.45);
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(pts[0], pts[1] - offset, 3.5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = rgba(ink, 0.5);
        ctx.fillText("θ₀", pts[0] > width - 40 ? pts[0] - 20 : pts[0] + 7, pts[1] - offset - 6);

        if (progress >= 1) {
          const ex = pts[pts.length - 2];
          const ey = pts[pts.length - 1] - offset;
          ctx.save();
          ctx.shadowColor = rgba(goldLight, 1);
          ctx.shadowBlur = 12;
          ctx.fillStyle = rgba(gold, 0.95);
          star(ctx, ex, ey, 7);
          ctx.fill();
          ctx.restore();
          ctx.strokeStyle = rgba(gold, 0.35);
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(ex, ey, 11, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = rgba(ink, 0.55);
          ctx.fillText("θ*", ex > width - 40 ? ex - 26 : ex + 14, ey + 3.5);
        }
      }

      if (animating) frame = requestAnimationFrame(draw);
    };

    /** Sparkle layer: glints at minima + gold dust. */
    const drawSparks = (now: number) => {
      const t = reduced ? 0 : now / 1000;
      const offset = window.scrollY * PARALLAX;
      sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      sctx.clearRect(0, 0, width, height);

      for (const d of world.dust) {
        const y = d.y - offset;
        if (y < -4 || y > height + 4) continue;
        const tw = reduced ? 0.6 : 0.5 + 0.5 * Math.sin(t * d.speed + d.phase);
        sctx.fillStyle = rgba(tw > 0.85 ? goldLight : gold, (dark ? 0.6 : 0.8) * tw);
        sctx.beginPath();
        sctx.arc(d.x, y, d.r * (0.7 + 0.5 * tw), 0, Math.PI * 2);
        sctx.fill();
      }

      sctx.shadowColor = rgba(goldLight, 1);
      sctx.shadowBlur = 10;
      for (const g of world.glints) {
        const y = g.y - offset;
        if (y < -20 || y > height + 20) continue;
        const wave = reduced ? 0.8 : Math.max(0, Math.sin(t * g.speed + g.phase));
        const a = Math.pow(wave, 2.2);
        if (a < 0.03) continue;
        sctx.fillStyle = rgba(dark ? goldLight : gold, 0.95 * a);
        star(sctx, g.x, y, g.size * (0.55 + 0.45 * a));
        sctx.fill();
      }
      sctx.shadowBlur = 0;

      quietCenter(sctx, width, height, 0.5);
    };

    const sparkLoop = (now: number) => {
      sparkFrame = requestAnimationFrame(sparkLoop);
      if (document.hidden || now - lastSpark < 33) return;
      lastSpark = now;
      drawSparks(now);
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(draw);
      // Under reduced motion the sparkle layer only redraws when the view moves.
      if (reduced && !sparkFrame)
        sparkFrame = requestAnimationFrame((now) => {
          sparkFrame = 0;
          drawSparks(now);
        });
    };

    readTheme();
    rebuild();
    schedule();
    if (!reduced) sparkFrame = requestAnimationFrame(sparkLoop);

    const onResize = () => {
      rebuild();
      schedule();
    };
    // Page height changes as images load and sections reveal; rebuild when it drifts.
    const heightWatch = new ResizeObserver(() => {
      if (Math.abs(document.documentElement.scrollHeight - docH) > 40) onResize();
    });
    heightWatch.observe(document.body);
    const themeWatch = new MutationObserver(() => {
      readTheme();
      schedule();
    });
    themeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(sparkFrame);
      heightWatch.disconnect();
      themeWatch.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <>
      <div aria-hidden className="gold-aura" />
      <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 -z-10" />
      <canvas ref={sparkRef} aria-hidden className="pointer-events-none fixed inset-0 -z-10" />
    </>
  );
}
