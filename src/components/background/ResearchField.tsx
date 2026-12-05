"use client";

import { useEffect, useRef } from "react";

/**
 * Background: a gold neural mesh with small animated "paper figures" in the margins.
 *
 * Layer 1 (whole page): a seeded constellation of nodes wired to their nearest
 * neighbours. Signals pulse along a subset of edges and some nodes twinkle. It is
 * faded behind the reading column.
 *
 * Layer 2 (margins only, wide screens): figures drawn the way they would sit in a
 * paper, each with a "Fig. n" caption, cycling through ML/AI motifs:
 *   forward pass (MLP), attention weights, embedding clusters, a sliding 3x3
 *   convolution, and train/val loss with early stopping.
 *
 * Everything is in document space with a slower scroll (parallax), so it never
 * tiles or repeats. One canvas, about 30 fps, paused while the tab is hidden;
 * under reduced motion it draws a still frame on scroll/resize/theme only.
 */

type RGB = [number, number, number];
type Node = { x: number; y: number; r: number; ph: number; glint: boolean; edges: number[] };
type Edge = { a: number; b: number; pulse: number; speed: number };
type MotifKind = "mlp" | "attention" | "embedding" | "conv" | "loss";
type Motif = { kind: MotifKind; x: number; y: number; w: number; h: number; n: number; seed: number; pts: number[] };

const PARALLAX = 0.55;
const CONTENT = 1104; // visible width of the reading column
const LINK = 150;
const FPS_MS = 33;
const KINDS: MotifKind[] = ["mlp", "attention", "embedding", "conv", "loss"];
const CAPTION: Record<MotifKind, string> = {
  mlp: "forward pass",
  attention: "attention · head 2",
  embedding: "embedding space",
  conv: "conv 3×3 · stride 1",
  loss: "loss · early stopping",
};

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function parseColor(value: string, fallback: RGB): RGB {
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

const rgba = (c: RGB, a: number) => `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${a})`;
const frac = (v: number) => v - Math.floor(v);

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

function buildWorld(width: number, height: number) {
  const rand = rng(20261205);

  // Constellation nodes, sorted by y so the visible slice is a contiguous range.
  const count = Math.max(40, Math.min(1800, Math.round((width * height) / 15_000)));
  const nodes: Node[] = Array.from({ length: count }, () => ({
    x: rand() * width,
    y: rand() * height,
    r: 0.9 + rand() * 1.4,
    ph: rand() * Math.PI * 2,
    glint: rand() < 0.07,
    edges: [],
  })).sort((p, q) => p.y - q.y);

  // Wire each node to its two nearest neighbours (bucketed search).
  const cols = Math.ceil(width / LINK) + 1;
  const buckets = new Map<number, number[]>();
  nodes.forEach((n, i) => {
    const key = Math.floor(n.y / LINK) * cols + Math.floor(n.x / LINK);
    const list = buckets.get(key);
    if (list) list.push(i);
    else buckets.set(key, [i]);
  });
  const edges: Edge[] = [];
  const seen = new Set<number>();
  nodes.forEach((n, i) => {
    const bx = Math.floor(n.x / LINK);
    const by = Math.floor(n.y / LINK);
    const near: [number, number][] = [];
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        for (const j of buckets.get((by + dy) * cols + bx + dx) ?? []) {
          if (j === i) continue;
          const d = Math.hypot(nodes[j].x - n.x, nodes[j].y - n.y);
          if (d < LINK) near.push([d, j]);
        }
      }
    }
    near.sort((p, q) => p[0] - q[0]);
    for (const [, j] of near.slice(0, 2)) {
      const key = Math.min(i, j) * 100_000 + Math.max(i, j);
      if (seen.has(key)) continue;
      seen.add(key);
      const index = edges.push({ a: i, b: j, pulse: rand() < 0.16 ? rand() : -1, speed: 0.18 + rand() * 0.35 }) - 1;
      nodes[Math.min(i, j)].edges.push(index);
    }
  });

  // Figures in the margins, alternating sides, in a shuffled motif order.
  const margin = (width - CONTENT) / 2;
  const motifs: Motif[] = [];
  if (margin >= 120) {
    const order = [...KINDS];
    const w = Math.min(margin - 40, 210);
    const h = Math.round(w * 0.78);
    let n = 1;
    for (let y = 260, side = 0; y < height - h - 60; y += 460 + rand() * 220, side ^= 1) {
      if ((n - 1) % order.length === 0) order.sort(() => rand() - 0.5);
      const kind = order[(n - 1) % order.length];
      const x = side === 0 ? (margin - w) / 2 : width - margin + (margin - w) / 2;
      const pts = Array.from({ length: 64 }, () => rand());
      motifs.push({ kind, x, y, w, h, n, seed: rand() * 10, pts });
      n++;
    }
  }

  return { nodes, edges, motifs };
}

type Palette = { ink: RGB; gold: RGB; light: RGB; deep: RGB; dark: boolean; mono: string };

function drawMotif(ctx: CanvasRenderingContext2D, m: Motif, oy: number, t: number, p: Palette) {
  const { w, h } = m;
  const x = m.x;
  const y = m.y - oy;
  const line = p.dark ? p.gold : p.deep;

  // Figure frame: corner brackets plus a caption.
  ctx.strokeStyle = rgba(line, 0.45);
  ctx.lineWidth = 1;
  ctx.beginPath();
  const c = 9;
  for (const [cx, cy, sx, sy] of [
    [x, y, 1, 1],
    [x + w, y, -1, 1],
    [x, y + h, 1, -1],
    [x + w, y + h, -1, -1],
  ] as const) {
    ctx.moveTo(cx, cy + sy * c);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx + sx * c, cy);
  }
  ctx.stroke();
  ctx.font = `10px ${p.mono}`;
  ctx.fillStyle = rgba(p.ink, 0.55);
  const label = `Fig. ${m.n}`;
  ctx.fillText(label, x, y + h + 16);
  ctx.fillStyle = rgba(p.ink, 0.4);
  ctx.fillText(CAPTION[m.kind], x + ctx.measureText(label).width + 7, y + h + 16);

  const pad = 14;
  const ix = x + pad;
  const iy = y + pad;
  const iw = w - pad * 2;
  const ih = h - pad * 2;

  if (m.kind === "mlp") {
    const layers = [3, 5, 5, 2];
    const pos = layers.map((n, l) =>
      Array.from({ length: n }, (_, k) => [ix + (iw * l) / (layers.length - 1), iy + (ih * (k + 1)) / (n + 1)] as const),
    );
    ctx.strokeStyle = rgba(line, 0.2);
    ctx.beginPath();
    for (let l = 0; l < layers.length - 1; l++)
      for (const a of pos[l])
        for (const b of pos[l + 1]) {
          ctx.moveTo(a[0], a[1]);
          ctx.lineTo(b[0], b[1]);
        }
    ctx.stroke();
    // Signals moving layer to layer.
    const wave = frac(t * 0.35 + m.seed) * (layers.length - 1);
    const l = Math.floor(wave);
    const f = wave - l;
    for (let s = 0; s < 4; s++) {
      const a = pos[l][Math.floor(m.pts[s] * pos[l].length)];
      const b = pos[l + 1][Math.floor(m.pts[s + 8] * pos[l + 1].length)];
      const px = a[0] + (b[0] - a[0]) * f;
      const py = a[1] + (b[1] - a[1]) * f;
      ctx.fillStyle = rgba(p.light, 0.35);
      ctx.beginPath();
      ctx.arc(px, py, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = rgba(p.gold, 1);
      ctx.beginPath();
      ctx.arc(px, py, 2, 0, Math.PI * 2);
      ctx.fill();
    }
    pos.forEach((layer, li) =>
      layer.forEach(([nx, ny]) => {
        const lit = li === l + 1 ? f : li === l ? 1 - f : 0;
        ctx.fillStyle = p.dark ? "#1a1813" : "#ffffff";
        ctx.beginPath();
        ctx.arc(nx, ny, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = rgba(line, 0.6);
        ctx.stroke();
        if (lit > 0.05) {
          ctx.fillStyle = rgba(p.gold, 0.85 * lit);
          ctx.fill();
        }
      }),
    );
    return;
  }

  if (m.kind === "attention") {
    const n = 7;
    const cell = Math.min(iw, ih) / n;
    const gx = ix + (iw - cell * n) / 2;
    for (let i = 0; i < n; i++) {
      const scores = Array.from({ length: n }, (_, j) =>
        Math.exp(2 * Math.sin(t * 0.5 + i * 1.1 + j * 0.6 + m.seed) + (i === j ? 1.2 : 0) + (j <= i ? 0.6 : -1.5)),
      );
      const sum = scores.reduce((s, v) => s + v, 0);
      for (let j = 0; j < n; j++) {
        ctx.fillStyle = rgba(p.gold, 0.06 + 0.85 * (scores[j] / sum));
        ctx.fillRect(gx + j * cell + 1, iy + i * cell + 1, cell - 2, cell - 2);
      }
    }
    ctx.strokeStyle = rgba(line, 0.35);
    ctx.strokeRect(gx, iy, cell * n, cell * n);
    return;
  }

  if (m.kind === "embedding") {
    const cx = ix + iw / 2;
    const cy = iy + ih / 2;
    const rot = t * 0.12 + m.seed;
    const tones = [p.gold, p.deep, p.ink];
    for (let k = 0; k < 3; k++) {
      const ang = rot + (k * Math.PI * 2) / 3;
      const kx = cx + Math.cos(ang) * iw * 0.27;
      const ky = cy + Math.sin(ang) * ih * 0.27;
      ctx.fillStyle = rgba(tones[k], k === 2 ? 0.45 : 0.75);
      for (let s = 0; s < 14; s++) {
        const r = (m.pts[(k * 14 + s) % 64] ** 0.7) * iw * 0.16;
        const a = m.pts[(k * 14 + s + 7) % 64] * Math.PI * 2 + t * 0.2;
        ctx.beginPath();
        ctx.arc(kx + Math.cos(a) * r, ky + Math.sin(a) * r * 0.8, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
      const tw = Math.max(0, Math.sin(t * 1.3 + k * 2.1 + m.seed)) ** 2;
      ctx.fillStyle = rgba(p.dark ? p.light : p.gold, 0.4 + 0.6 * tw);
      star(ctx, kx, ky, 4 + 3 * tw);
      ctx.fill();
    }
    return;
  }

  if (m.kind === "conv") {
    const n = 6;
    const out = n - 2;
    const cell = Math.min(iw * 0.55, ih) / n;
    const ox = ix;
    const ocell = cell * 0.9;
    const px = ix + iw - ocell * out;
    const py = iy + (ih - ocell * out) / 2;
    const step = Math.floor(t * 1.6 + m.seed * 3) % (out * out);
    const kx = step % out;
    const ky = Math.floor(step / out);
    ctx.strokeStyle = rgba(line, 0.25);
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n; j++) {
        ctx.fillStyle = rgba(p.gold, 0.05 + 0.18 * m.pts[(i * n + j) % 64]);
        ctx.fillRect(ox + j * cell + 1, iy + i * cell + 1, cell - 2, cell - 2);
      }
    ctx.fillStyle = rgba(p.gold, 0.32);
    ctx.fillRect(ox + kx * cell, iy + ky * cell, cell * 3, cell * 3);
    ctx.strokeStyle = rgba(line, 0.8);
    ctx.lineWidth = 1.2;
    ctx.strokeRect(ox + kx * cell, iy + ky * cell, cell * 3, cell * 3);
    ctx.lineWidth = 1;
    for (let k = 0; k <= step; k++) {
      ctx.fillStyle = rgba(p.gold, k === step ? 0.95 : 0.2 + 0.5 * m.pts[(k + 20) % 64]);
      ctx.fillRect(px + (k % out) * ocell + 1, py + Math.floor(k / out) * ocell + 1, ocell - 2, ocell - 2);
    }
    ctx.strokeStyle = rgba(line, 0.3);
    ctx.strokeRect(px, py, ocell * out, ocell * out);
    ctx.setLineDash([2, 3]);
    ctx.beginPath();
    ctx.moveTo(ox + (kx + 3) * cell, iy + (ky + 1.5) * cell);
    ctx.lineTo(px + kx * ocell + ocell / 2, py + ky * ocell + ocell / 2);
    ctx.stroke();
    ctx.setLineDash([]);
    return;
  }

  // Loss curves: train keeps falling, validation turns back up; the star marks early stopping.
  const train = (u: number) => Math.exp(-3.2 * u) * 0.85 + 0.06 + 0.012 * Math.sin(u * 40 + m.seed);
  const val = (u: number) => Math.exp(-2.6 * u) * 0.8 + 0.14 + 0.28 * u * u * u + 0.015 * Math.sin(u * 27 + m.seed);
  const X = (u: number) => ix + u * iw;
  const Y = (v: number) => iy + ih - v * ih;
  ctx.strokeStyle = rgba(p.ink, 0.25);
  ctx.beginPath();
  ctx.moveTo(ix, iy);
  ctx.lineTo(ix, iy + ih);
  ctx.lineTo(ix + iw, iy + ih);
  ctx.stroke();
  const head = Math.min(1, frac(t * 0.08 + m.seed) * 1.25);
  ctx.lineWidth = 1.4;
  ctx.strokeStyle = rgba(line, 0.85);
  ctx.beginPath();
  for (let u = 0; u <= head; u += 0.01) (u === 0 ? ctx.moveTo : ctx.lineTo).call(ctx, X(u), Y(train(u)));
  ctx.stroke();
  ctx.setLineDash([3, 3]);
  ctx.strokeStyle = rgba(p.gold, 0.9);
  ctx.beginPath();
  for (let u = 0; u <= head; u += 0.01) (u === 0 ? ctx.moveTo : ctx.lineTo).call(ctx, X(u), Y(val(u)));
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.lineWidth = 1;
  let best = 0;
  for (let u = 0; u <= 1; u += 0.01) if (val(u) < val(best)) best = u;
  if (head >= best) {
    ctx.fillStyle = rgba(p.dark ? p.light : p.gold, 1);
    star(ctx, X(best), Y(val(best)), 6);
    ctx.fill();
  }
}

export function ResearchField() {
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
    let frame = 0;
    let last = 0;
    const pal: Palette = {
      ink: [27, 23, 16],
      gold: [212, 165, 55],
      light: [246, 227, 166],
      deep: [143, 104, 18],
      dark: false,
      mono: "ui-monospace, monospace",
    };

    const readTheme = () => {
      const root = getComputedStyle(document.documentElement);
      pal.ink = parseColor(root.getPropertyValue("--ink"), [27, 23, 16]);
      pal.gold = parseColor(root.getPropertyValue("--gold-2"), [212, 165, 55]);
      pal.light = parseColor(root.getPropertyValue("--gold-1"), [246, 227, 166]);
      pal.deep = parseColor(root.getPropertyValue("--accent-text"), [143, 104, 18]);
      pal.dark = document.documentElement.classList.contains("dark");
      const family = getComputedStyle(document.body).getPropertyValue("--font-mono").trim();
      pal.mono = family ? `${family}, ui-monospace, monospace` : "ui-monospace, monospace";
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
      world = buildWorld(width, (docH - height) * PARALLAX + height + 240);
    };

    const draw = (now: number) => {
      const t = reduced ? 4 : now / 1000;
      const oy = window.scrollY * PARALLAX;
      const { nodes, edges, motifs } = world;
      const line = pal.dark ? pal.gold : pal.deep;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      // Visible node range (nodes are sorted by y).
      let lo = 0;
      let hi = nodes.length;
      const top = oy - LINK;
      const bottom = oy + height + LINK;
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (nodes[mid].y < top) lo = mid + 1;
        else hi = mid;
      }
      const start = lo;
      let end = start;
      while (end < nodes.length && nodes[end].y < bottom) end++;

      const px = (i: number) => nodes[i].x + Math.sin(t * 0.3 + nodes[i].ph) * 4;
      const py = (i: number) => nodes[i].y - oy + Math.cos(t * 0.25 + nodes[i].ph) * 4;

      ctx.lineWidth = 0.8;
      ctx.strokeStyle = rgba(line, pal.dark ? 0.16 : 0.2);
      ctx.beginPath();
      for (let i = start; i < end; i++)
        for (const e of nodes[i].edges) {
          ctx.moveTo(px(edges[e].a), py(edges[e].a));
          ctx.lineTo(px(edges[e].b), py(edges[e].b));
        }
      ctx.stroke();

      // Signals travelling along edges.
      for (let i = start; i < end; i++)
        for (const e of nodes[i].edges) {
          const edge = edges[e];
          if (edge.pulse < 0) continue;
          const f = frac(edge.pulse + t * edge.speed);
          const x = px(edge.a) + (px(edge.b) - px(edge.a)) * f;
          const y = py(edge.a) + (py(edge.b) - py(edge.a)) * f;
          ctx.fillStyle = rgba(pal.light, pal.dark ? 0.25 : 0.55);
          ctx.beginPath();
          ctx.arc(x, y, 4, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = rgba(pal.gold, 0.95);
          ctx.beginPath();
          ctx.arc(x, y, 1.6, 0, Math.PI * 2);
          ctx.fill();
        }

      for (let i = start; i < end; i++) {
        const n = nodes[i];
        const tw = 0.5 + 0.5 * Math.sin(t * 0.9 + n.ph);
        if (n.glint) {
          const a = Math.max(0, Math.sin(t * 0.8 + n.ph)) ** 2;
          ctx.fillStyle = rgba(pal.dark ? pal.light : pal.gold, 0.25 + 0.75 * a);
          star(ctx, px(i), py(i), 3 + 5 * a);
          ctx.fill();
        } else {
          ctx.fillStyle = rgba(line, (pal.dark ? 0.35 : 0.4) + 0.3 * tw);
          ctx.beginPath();
          ctx.arc(px(i), py(i), n.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Quiet the mesh behind the reading column.
      ctx.globalCompositeOperation = "destination-out";
      const margin = (width - CONTENT) / 2;
      if (margin > 40) {
        const g = ctx.createLinearGradient(0, 0, width, 0);
        const edge = Math.max(0, margin - 30) / width;
        const inner = Math.min(0.5, (margin + 110) / width);
        g.addColorStop(0, "rgba(0,0,0,0)");
        g.addColorStop(edge, "rgba(0,0,0,0)");
        g.addColorStop(inner, "rgba(0,0,0,0.7)");
        g.addColorStop(1 - inner, "rgba(0,0,0,0.7)");
        g.addColorStop(1 - edge, "rgba(0,0,0,0)");
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g;
      } else {
        ctx.fillStyle = "rgba(0,0,0,0.55)";
      }
      ctx.fillRect(0, 0, width, height);
      ctx.globalCompositeOperation = "source-over";

      // Paper figures in the margins.
      for (const m of motifs) {
        if (m.y + m.h + 30 < oy || m.y - 20 > oy + height) continue;
        drawMotif(ctx, m, oy, t + m.seed, pal);
      }
    };

    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      if (document.hidden || now - last < FPS_MS) return;
      last = now;
      draw(now);
    };

    // Under reduced motion, draw a still frame only when the view changes.
    let still = 0;
    const redrawStill = () => {
      if (!reduced || still) return;
      still = requestAnimationFrame((now) => {
        still = 0;
        draw(now);
      });
    };

    readTheme();
    rebuild();
    if (reduced) redrawStill();
    else frame = requestAnimationFrame(loop);

    const onResize = () => {
      rebuild();
      redrawStill();
    };
    const heightWatch = new ResizeObserver(() => {
      if (Math.abs(document.documentElement.scrollHeight - docH) > 40) onResize();
    });
    heightWatch.observe(document.body);
    const themeWatch = new MutationObserver(() => {
      readTheme();
      redrawStill();
    });
    themeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    window.addEventListener("scroll", redrawStill, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(still);
      heightWatch.disconnect();
      themeWatch.disconnect();
      window.removeEventListener("scroll", redrawStill);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <>
      <div aria-hidden className="gold-aura" />
      <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 -z-10" />
    </>
  );
}
