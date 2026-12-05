"use client";

import { useRef, useState } from "react";
import os from "@/content/os.json";
import { LAUNCHERS, useOS } from "./OSContext";
import { AppTile, FolderIcon } from "./icons";

const BASE = 50;
const MAX = 76;
const RANGE = 140;

/** Dock with distance-based magnification, running dots and a launch bounce. */
export function Dock() {
  const { wm, dispatch, launch } = useOS();
  const [mouseX, setMouseX] = useState<number | null>(null);
  const [bouncing, setBouncing] = useState<string | null>(null);
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});
  // Icon centres, measured at rest size when the pointer enters the dock.
  const [centers, setCenters] = useState<Record<string, number> | null>(null);

  const measure = () => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const next: Record<string, number> = {};
    for (const [id, el] of Object.entries(refs.current)) {
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      next[id] = rect.left + rect.width / 2;
    }
    setCenters(next);
  };

  const sizeFor = (id: string) => {
    if (mouseX === null || !centers || centers[id] === undefined) return BASE;
    const distance = Math.abs(mouseX - centers[id]);
    if (distance > RANGE) return BASE;
    return BASE + (MAX - BASE) * Math.cos((distance / RANGE) * (Math.PI / 2));
  };

  const onClick = (id: string) => {
    const launcher = LAUNCHERS[id];
    const running = wm.windows.filter((w) => w.app === launcher.app && (!launcher.folder || w.title === launcher.label));
    const minimized = running.find((w) => w.minimized);
    if (minimized) {
      dispatch({ type: "restore", id: minimized.id });
      return;
    }
    if (!running.length) {
      setBouncing(id);
      window.setTimeout(() => setBouncing(null), 700);
    }
    launch(id);
  };

  const items = os.dock;

  return (
    <nav aria-label="Dock" className="pointer-events-none absolute inset-x-0 bottom-3 z-[8000] flex justify-center">
      <div
        onPointerEnter={() => mouseX === null && measure()}
        onPointerMove={(event) => setMouseX(event.clientX)}
        onPointerLeave={() => {
          setMouseX(null);
          setCenters(null);
        }}
        className="pointer-events-auto flex items-end gap-2 rounded-[22px] border-2 border-[#141414] bg-[#faf8f5]/70 px-3 pb-2 pt-2 shadow-[5px_5px_0_#141414] backdrop-blur-xl"
      >
        {items.map((id, index) => {
          const launcher = LAUNCHERS[id];
          const size = sizeFor(id);
          const running = wm.windows.some((w) => w.app === launcher.app && (!launcher.folder || w.title === launcher.label));
          return (
            <div key={id} className="flex items-end">
              {index === items.length - 1 ? <span className="mr-2 h-12 w-[2px] self-center bg-[#141414]/25" aria-hidden /> : null}
              <button
                ref={(el) => {
                  refs.current[id] = el;
                }}
                type="button"
                data-dock-app={launcher.app}
                aria-label={launcher.label}
                onClick={() => onClick(id)}
                className={`group relative flex flex-col items-center ${bouncing === id ? "animate-dock-bounce" : ""}`}
                style={{ width: size, transition: mouseX === null ? "width 200ms ease-out" : undefined }}
              >
                <span className="pointer-events-none absolute -top-9 whitespace-nowrap rounded-md border-2 border-[#141414] bg-[#fffdfa] px-2 py-0.5 text-[12px] font-semibold text-[#141414] opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                  {launcher.label}
                </span>
                {launcher.folder ? (
                  <span className="grid place-items-center" style={{ width: size, height: size }}>
                    <FolderIcon size={size * 0.92} />
                  </span>
                ) : (
                  <AppTile app={launcher.app} size={size} />
                )}
                <span className={`mt-1 h-1 w-1 rounded-full ${running ? "bg-[#141414]" : "bg-transparent"}`} aria-hidden />
              </button>
            </div>
          );
        })}
      </div>
    </nav>
  );
}
