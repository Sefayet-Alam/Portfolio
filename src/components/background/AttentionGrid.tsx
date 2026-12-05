"use client";

import { useEffect, useRef } from "react";

/**
 * "Attention grid": a fixed graph-paper background. Cells near the pointer
 * and near a slowly drifting focal point tint toward the accent colour, like
 * a soft attention heat-map. Colours are read from CSS tokens (--grid,
 * --grid-glow) so it follows the theme class. Static under reduced motion,
 * paused while the tab is hidden.
 */
const CELL = 44;

export function AttentionGrid() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer = window.matchMedia("(pointer: fine)").matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let raf = 0;
    let running = true;
    let gridColor = "rgba(20,20,20,0.065)";
    let glow = "214, 40, 40";

    // Pointer target and eased position; start off-screen so nothing glows.
    const pointer = { x: -9999, y: -9999, tx: -9999, ty: -9999, active: 0 };

    const readTokens = () => {
      const styles = getComputedStyle(document.documentElement);
      gridColor = styles.getPropertyValue("--grid").trim() || gridColor;
      glow = styles.getPropertyValue("--grid-glow").trim() || glow;
    };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (time: number) => {
      ctx.clearRect(0, 0, width, height);

      // Scroll shifts the grid a little so it feels attached to the page.
      const scroll = window.scrollY * 0.25;
      const offsetY = -(scroll % CELL);

      // Drifting focal point on a slow Lissajous path.
      const t = reduced ? 0 : time / 1000;
      const fx = width * (0.62 + 0.26 * Math.sin(t * 0.11));
      const fy = height * (0.38 + 0.22 * Math.sin(t * 0.17 + 1.3));

      pointer.x += (pointer.tx - pointer.x) * 0.12;
      pointer.y += (pointer.ty - pointer.y) * 0.12;

      const cols = Math.ceil(width / CELL) + 1;
      const rows = Math.ceil(height / CELL) + 2;

      // Heat cells: only those within reach of either focus are filled.
      for (let r = 0; r < rows; r++) {
        const y = offsetY + r * CELL;
        for (let c = 0; c < cols; c++) {
          const x = c * CELL;
          const cx = x + CELL / 2;
          const cy = y + CELL / 2;

          const dF = Math.hypot(cx - fx, cy - fy);
          const dP = Math.hypot(cx - pointer.x, cy - pointer.y);
          const heat =
            Math.max(0, 1 - dF / 420) * 0.07 +
            Math.max(0, 1 - dP / 190) * 0.16 * pointer.active;

          if (heat > 0.004) {
            ctx.fillStyle = `rgba(${glow}, ${heat.toFixed(3)})`;
            ctx.fillRect(x + 1, y + 1, CELL - 2, CELL - 2);
          }
        }
      }

      // Grid lines on top.
      ctx.strokeStyle = gridColor;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let c = 0; c <= cols; c++) {
        const x = Math.round(c * CELL) + 0.5;
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
      }
      for (let r = 0; r <= rows; r++) {
        const y = Math.round(offsetY + r * CELL) + 0.5;
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
      }
      ctx.stroke();
    };

    const loop = (time: number) => {
      if (!running) return;
      draw(time);
      raf = requestAnimationFrame(loop);
    };

    const onPointer = (event: PointerEvent) => {
      pointer.tx = event.clientX;
      pointer.ty = event.clientY;
      pointer.active = 1;
    };
    const onLeave = () => {
      pointer.active = 0;
    };
    const onVisibility = () => {
      running = !document.hidden && !reduced;
      cancelAnimationFrame(raf);
      if (running) raf = requestAnimationFrame(loop);
    };
    const onScrollStatic = () => draw(0);

    // Re-read colours whenever the theme class on <html> changes.
    const themeObserver = new MutationObserver(() => {
      readTokens();
      if (reduced) draw(0);
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    readTokens();
    resize();
    window.addEventListener("resize", resize);

    if (reduced) {
      draw(0);
      window.addEventListener("scroll", onScrollStatic, { passive: true });
    } else {
      if (finePointer) {
        window.addEventListener("pointermove", onPointer, { passive: true });
        document.addEventListener("pointerleave", onLeave);
      }
      document.addEventListener("visibilitychange", onVisibility);
      raf = requestAnimationFrame(loop);
    }

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      themeObserver.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", onScrollStatic);
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10">
      <canvas ref={canvasRef} className="block h-full w-full" />
      {/* Soft paper vignette so the grid fades toward the edges. */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_35%,transparent_40%,var(--paper)_100%)] opacity-70" />
    </div>
  );
}
