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

  return { wells, lo, hi, runs };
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

export function LossLandscape() {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let docH = 0;
    let world = buildWorld(1, 1);
    let ink: [number, number, number] = [20, 20, 20];
    let accent: [number, number, number] = [214, 40, 40];
    let dark = false;
    let mono = "ui-monospace, monospace";
    let frame = 0;

    const readTheme = () => {
      const root = getComputedStyle(document.documentElement);
      ink = parseColor(root.getPropertyValue("--ink"), [20, 20, 20]);
      accent = parseColor(root.getPropertyValue("--accent"), [214, 40, 40]);
      dark = document.documentElement.classList.contains("dark");
      const family = getComputedStyle(document.body).getPropertyValue("--font-mono").trim();
      mono = family ? `${family}, ui-monospace, monospace` : "ui-monospace, monospace";
    };

    const rebuild = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      docH = document.documentElement.scrollHeight;
      const previous = world.runs;
      world = buildWorld(width, (docH - height) * PARALLAX + height + 240);
      // Keep already-drawn runs drawn when the page height settles.
      world.runs.forEach((run, index) => {
        if (previous[index]?.t0 != null) run.t0 = 0;
      });
    };

    const rgba = (c: [number, number, number], a: number) => `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${a})`;

    const draw = (now: number) => {
      frame = 0;
      const offset = window.scrollY * PARALLAX;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      // Sample the visible slice of the surface.
      const cols = Math.ceil(width / STEP) + 2;
      const rows = Math.ceil(height / STEP) + 2;
      const local = world.wells.filter((w) => {
        const reach = Math.sqrt(w.r2);
        return w.y + reach > offset && w.y - reach < offset + height;
      });
      const vals = new Float32Array(cols * rows);
      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < cols; i++) vals[j * cols + i] = field(local, i * STEP, j * STEP + offset);
      }

      const { lo, hi } = world;
      const span = hi - lo || 1;
      const base = dark ? 0.1 : 0.09;
      ctx.lineWidth = 1;
      for (let k = 0; k < LEVELS; k++) {
        const level = lo + ((k + 0.6) * span) / LEVELS;
        ctx.beginPath();
        traceLevel(ctx, vals, cols, rows, level);
        // The two deepest levels mark the minima in the accent colour.
        ctx.strokeStyle = k < 2 ? rgba(accent, dark ? 0.3 : 0.24) : rgba(ink, k % 5 === 0 ? base * 1.8 : base);
        ctx.stroke();
      }

      // Quiet the contours behind the reading column.
      ctx.globalCompositeOperation = "destination-out";
      const margin = (width - CONTENT) / 2;
      if (margin > 40) {
        const g = ctx.createLinearGradient(0, 0, width, 0);
        const edge = Math.max(0, margin - 40) / width;
        const inner = Math.min(0.5, (margin + 90) / width);
        g.addColorStop(0, "rgba(0,0,0,0)");
        g.addColorStop(edge, "rgba(0,0,0,0)");
        g.addColorStop(inner, "rgba(0,0,0,0.72)");
        g.addColorStop(1 - inner, "rgba(0,0,0,0.72)");
        g.addColorStop(1 - edge, "rgba(0,0,0,0)");
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g;
      } else {
        ctx.fillStyle = "rgba(0,0,0,0.5)";
      }
      ctx.fillRect(0, 0, width, height);
      ctx.globalCompositeOperation = "source-over";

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

        ctx.setLineDash([3, 4]);
        ctx.strokeStyle = rgba(accent, 0.55);
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(pts[0], pts[1] - offset);
        for (let i = 1; i < count; i++) ctx.lineTo(pts[i * 2], pts[i * 2 + 1] - offset);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = rgba(accent, 0.6);
        for (let i = 6; i < count; i += 8) {
          ctx.beginPath();
          ctx.arc(pts[i * 2], pts[i * 2 + 1] - offset, 1.6, 0, Math.PI * 2);
          ctx.fill();
        }

        // theta_0: hollow start marker.
        ctx.strokeStyle = rgba(ink, 0.45);
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(pts[0], pts[1] - offset, 3.5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = rgba(ink, 0.45);
        ctx.fillText("θ₀", pts[0] > width - 40 ? pts[0] - 20 : pts[0] + 7, pts[1] - offset - 6);

        if (progress >= 1) {
          const ex = pts[pts.length - 2];
          const ey = pts[pts.length - 1] - offset;
          ctx.fillStyle = rgba(accent, 0.85);
          ctx.beginPath();
          ctx.arc(ex, ey, 3.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = rgba(accent, 0.28);
          ctx.beginPath();
          ctx.arc(ex, ey, 8, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = rgba(ink, 0.5);
          ctx.fillText("θ*", ex > width - 40 ? ex - 24 : ex + 11, ey + 3.5);
        }
      }

      if (animating) frame = requestAnimationFrame(draw);
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };

    readTheme();
    rebuild();
    schedule();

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
      heightWatch.disconnect();
      themeWatch.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 -z-10" />;
}
