"use client";

import { useEffect, useState } from "react";

const KEY = "sefos:booted";

/** Short boot sequence, once per browser session. Click or any key skips it. */
export function BootScreen({ onDone }: { onDone: () => void }) {
  const [progress, setProgress] = useState(0);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    let skip = false;
    try {
      skip = sessionStorage.getItem(KEY) === "1" || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    } catch {
      /* ignore */
    }
    if (skip) {
      onDone();
      return;
    }
    const started = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - started) / 1300);
      setProgress(p);
      if (p < 1) frame = requestAnimationFrame(tick);
      else finish();
    };
    const finish = () => {
      try {
        sessionStorage.setItem(KEY, "1");
      } catch {
        /* ignore */
      }
      setLeaving(true);
      window.setTimeout(onDone, 380);
    };
    const skipNow = () => {
      cancelAnimationFrame(frame);
      finish();
    };
    frame = requestAnimationFrame(tick);
    window.addEventListener("pointerdown", skipNow, { once: true });
    window.addEventListener("keydown", skipNow, { once: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointerdown", skipNow);
      window.removeEventListener("keydown", skipNow);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      className="fixed inset-0 z-[10000] grid place-items-center bg-[#0f0f10] transition-opacity duration-300"
      style={{ opacity: leaving ? 0 : 1 }}
      aria-label="SefOS is starting"
      role="status"
    >
      <div className="flex flex-col items-center">
        <span className="grid h-20 w-20 place-items-center rounded-[22px] border-2 border-[#f4f2ee] bg-[#d62828] text-3xl font-black tracking-tight text-white shadow-[5px_5px_0_#f4f2ee]">
          SA
        </span>
        <div className="mt-10 h-[5px] w-48 overflow-hidden rounded-full bg-white/15">
          <div className="h-full rounded-full bg-[#f4f2ee]" style={{ width: `${progress * 100}%` }} />
        </div>
        <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.2em] text-white/40">Click to skip</p>
      </div>
    </div>
  );
}
