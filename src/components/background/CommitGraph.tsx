"use client";

import { useEffect, useRef } from "react";

/**
 * Background: a git commit graph running down the page margins over a faint
 * dot grid. The graph lives in document space (it scrolls with the page);
 * commits above the reading line are filled, ones below are hollow, and a
 * HEAD tag sits on the commit nearest the middle of the viewport. Colours
 * come from CSS tokens so it follows the theme. No animation loop: it
 * redraws on scroll/resize/pointer only, and the HEAD pulse is skipped under
 * reduced motion.
 */

type Commit = { x: number; y: number; lane: number; hash: string; merge?: boolean };
type Edge = { x1: number; y1: number; x2: number; y2: number; lane: number };

const HEX = "0123456789abcdef";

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

/** Builds one margin graph: a main lane plus feature branches that fork and merge back. */
function buildGraph(xs: number[], height: number, seed: number) {
  const rand = rng(seed);
  const commits: Commit[] = [];
  const edges: Edge[] = [];
  const hash = () => Array.from({ length: 7 }, () => HEX[Math.floor(rand() * 16)]).join("");
  const main = 0;
  let y = 120;
  let prev: Commit = { x: xs[main], y, lane: main, hash: hash() };
  commits.push(prev);
  while (y < height - 80) {
    const branchLane = xs.length > 1 && rand() < 0.38 ? 1 + Math.floor(rand() * (xs.length - 1)) : -1;
    if (branchLane > 0) {
      // Fork: a short feature branch with 1-3 commits, then merge back.
      const count = 1 + Math.floor(rand() * 3);
      let by = y;
      let bprev = prev;
      for (let i = 0; i < count; i++) {
        by += 70 + rand() * 50;
        const c: Commit = { x: xs[branchLane], y: by, lane: branchLane, hash: hash() };
        edges.push({ x1: bprev.x, y1: bprev.y, x2: c.x, y2: c.y, lane: branchLane });
        commits.push(c);
        bprev = c;
      }
      // Meanwhile main moves on once, then the merge commit lands on main.
      const mid: Commit = { x: xs[main], y: y + (by - y) * 0.5, lane: main, hash: hash() };
      edges.push({ x1: prev.x, y1: prev.y, x2: mid.x, y2: mid.y, lane: main });
      commits.push(mid);
      y = by + 70 + rand() * 40;
      const merge: Commit = { x: xs[main], y, lane: main, hash: hash(), merge: true };
      edges.push({ x1: mid.x, y1: mid.y, x2: merge.x, y2: merge.y, lane: main });
      edges.push({ x1: bprev.x, y1: bprev.y, x2: merge.x, y2: merge.y, lane: branchLane });
      commits.push(merge);
      prev = merge;
    } else {
      y += 80 + rand() * 70;
      const c: Commit = { x: xs[main], y, lane: main, hash: hash() };
      edges.push({ x1: prev.x, y1: prev.y, x2: c.x, y2: c.y, lane: main });
      commits.push(c);
      prev = c;
    }
  }
  return { commits, edges };
}

export function CommitGraph() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let docH = 0;
    let commits: Commit[] = [];
    let edges: Edge[] = [];
    let ink: [number, number, number] = [20, 20, 20];
    let accent: [number, number, number] = [214, 40, 40];
    let showHashes = false;
    let frame = 0;
    let pulse = 0;
    let pulseRaf = 0;

    const readTheme = () => {
      const css = getComputedStyle(document.documentElement);
      ink = parseColor(css.getPropertyValue("--ink"), ink);
      accent = parseColor(css.getPropertyValue("--grid-glow"), accent);
    };

    const layout = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      docH = Math.max(document.documentElement.scrollHeight, height);

      // Lanes live in the margins outside the 72rem content column when there
      // is room; on narrow screens a single faint lane hugs each edge.
      const content = Math.min(1152, width);
      const margin = (width - content) / 2;
      const gap = 22;
      let left: number[];
      let right: number[];
      if (margin >= 110) {
        const lx = margin * 0.42;
        left = [lx, lx + gap, lx + gap * 2];
        right = [width - lx, width - lx - gap, width - lx - gap * 2];
        showHashes = margin >= 150;
      } else {
        left = [8];
        right = [width - 8];
        showHashes = false;
      }
      const a = buildGraph(left, docH, 7);
      const b = buildGraph(right, docH, 31);
      commits = [...a.commits, ...b.commits];
      edges = [...a.edges, ...b.edges];
      draw();
    };

    const rgba = (c: [number, number, number], a: number) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;

    const draw = () => {
      frame = 0;
      const scrollY = window.scrollY;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const readLine = scrollY + height * 0.5;
      const top = scrollY - 40;
      const bottom = scrollY + height + 40;

      // Edges: straight on a lane, a smooth S-curve when switching lanes.
      ctx.lineWidth = 1.5;
      for (const e of edges) {
        if (Math.max(e.y1, e.y2) < top || Math.min(e.y1, e.y2) > bottom) continue;
        const done = e.y2 <= readLine;
        ctx.strokeStyle = e.lane === 0 ? rgba(ink, done ? 0.22 : 0.12) : rgba(accent, done ? 0.32 : 0.14);
        ctx.beginPath();
        ctx.moveTo(e.x1, e.y1 - scrollY);
        if (e.x1 === e.x2) ctx.lineTo(e.x2, e.y2 - scrollY);
        else {
          const my = (e.y1 + e.y2) / 2 - scrollY;
          ctx.bezierCurveTo(e.x1, my, e.x2, my, e.x2, e.y2 - scrollY);
        }
        ctx.stroke();
      }

      // Commits + HEAD.
      let head: Commit | null = null;
      for (const c of commits) {
        if (c.y <= readLine && (!head || c.y > head.y) && c.lane === 0 && c.x < width / 2) head = c;
      }
      ctx.font = "10px ui-monospace, SFMono-Regular, Menlo, monospace";
      ctx.textBaseline = "middle";
      for (const c of commits) {
        if (c.y < top || c.y > bottom) continue;
        const y = c.y - scrollY;
        const done = c.y <= readLine;
        const r = c.merge ? 4.5 : 3.5;
        ctx.beginPath();
        ctx.arc(c.x, y, r, 0, Math.PI * 2);
        const color = c.lane === 0 ? ink : accent;
        if (done) {
          ctx.fillStyle = rgba(color, c.lane === 0 ? 0.42 : 0.5);
          ctx.fill();
        } else {
          ctx.strokeStyle = rgba(color, 0.22);
          ctx.lineWidth = 1.4;
          ctx.stroke();
        }
        if (showHashes && c.lane === 0) {
          const right = c.x > width / 2;
          ctx.fillStyle = rgba(ink, done ? 0.3 : 0.14);
          ctx.textAlign = right ? "right" : "left";
          ctx.fillText(c.hash, right ? c.x - 72 : c.x + 72, y);
        }
      }

      if (head) {
        const y = head.y - scrollY;
        const glow = reduced ? 0 : (Math.sin(pulse) + 1) / 2;
        ctx.beginPath();
        ctx.arc(head.x, y, 9 + glow * 4, 0, Math.PI * 2);
        ctx.fillStyle = rgba(accent, 0.12 + glow * 0.08);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(head.x, y, 5, 0, Math.PI * 2);
        ctx.fillStyle = rgba(accent, 0.95);
        ctx.fill();
        if (showHashes) {
          const label = "HEAD → main";
          ctx.font = "600 10px ui-monospace, SFMono-Regular, Menlo, monospace";
          const w = ctx.measureText(label).width + 12;
          const lx = head.x + 14;
          ctx.fillStyle = rgba(accent, 0.92);
          ctx.beginPath();
          ctx.roundRect(lx, y - 9, w, 18, 4);
          ctx.fill();
          ctx.fillStyle = "#ffffff";
          ctx.textAlign = "left";
          ctx.fillText(label, lx + 6, y + 0.5);
        }
      }
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };

    const tick = () => {
      pulse += 0.045;
      draw();
      pulseRaf = requestAnimationFrame(tick);
    };

    readTheme();
    layout();
    if (!reduced) pulseRaf = requestAnimationFrame(tick);

    const onResize = () => layout();
    const onVisibility = () => {
      cancelAnimationFrame(pulseRaf);
      if (!document.hidden && !reduced) pulseRaf = requestAnimationFrame(tick);
    };
    // Page height changes as images load and sections animate in.
    const sizeObserver = new ResizeObserver(() => {
      if (Math.abs(document.documentElement.scrollHeight - docH) > 40) layout();
    });
    sizeObserver.observe(document.body);
    const themeObserver = new MutationObserver(() => {
      readTheme();
      schedule();
    });
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(pulseRaf);
      sizeObserver.disconnect();
      themeObserver.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-10"
      style={{
        backgroundImage: "radial-gradient(var(--grid-dot) 1.1px, transparent 1.4px)",
        backgroundSize: "26px 26px",
      }}
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}
