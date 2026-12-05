"use client";

import { useEffect, useRef, useState } from "react";
import os from "@/content/os.json";
import { MENU_H } from "@/lib/os/windows";
import { LAUNCHERS, useOS } from "./OSContext";
import { AppTile, DocIcon, FolderIcon } from "./icons";

type Pos = Record<string, { x: number; y: number }>;
const POS_KEY = "sefos:icons";
const CELL_W = 96;
const CELL_H = 104;

function defaultPositions(width: number, height: number): Pos {
  // Columns from the right edge, like a fresh desktop; wrap before the dock.
  const rows = Math.max(1, Math.floor((height - MENU_H - 18 - 110) / CELL_H));
  return Object.fromEntries(
    os.desktop.map((id, i) => [
      id,
      { x: Math.max(16, width - CELL_W - 24 - Math.floor(i / rows) * CELL_W), y: MENU_H + 18 + (i % rows) * CELL_H },
    ]),
  );
}

function DesktopGlyph({ id }: { id: string }) {
  const launcher = LAUNCHERS[id];
  if (launcher.folder) return <FolderIcon size={60} />;
  if (id === "resume") return <DocIcon kind="pdf" size={56} />;
  return <AppTile app={launcher.app} size={52} />;
}

export function Desktop() {
  const { launch, openApp, wallpaper, wallpapers, setWallpaper } = useOS();
  const [pos, setPos] = useState<Pos | null>(null);
  const [selected, setSelected] = useState<string[]>([]);
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null);
  const [band, setBand] = useState<{ x0: number; y0: number; x1: number; y1: number } | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const fallback = defaultPositions(window.innerWidth, window.innerHeight);
    let saved: Pos = {};
    try {
      saved = JSON.parse(localStorage.getItem(POS_KEY) ?? "{}");
    } catch {
      /* ignore */
    }
    // Keep saved spots only if they are still on screen.
    const merged = Object.fromEntries(
      os.desktop.map((id) => {
        const p = saved[id];
        const ok = p && p.x < window.innerWidth - 40 && p.y < window.innerHeight - 120;
        return [id, ok ? p : fallback[id]];
      }),
    );
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPos(merged);
  }, []);

  useEffect(() => {
    if (!menu) return;
    const close = () => setMenu(null);
    window.addEventListener("pointerdown", close);
    return () => window.removeEventListener("pointerdown", close);
  }, [menu]);

  const persist = (next: Pos) => {
    try {
      localStorage.setItem(POS_KEY, JSON.stringify(next));
    } catch {
      /* ignore */
    }
  };

  const dragIcon = (id: string) => (event: React.PointerEvent<HTMLButtonElement>) => {
    if (event.button !== 0 || !pos) return;
    event.stopPropagation();
    setSelected([id]);
    const start = { x: event.clientX, y: event.clientY };
    const origin = pos[id];
    const el = event.currentTarget;
    el.setPointerCapture(event.pointerId);
    let moved = false;
    let latest = pos;
    const onMove = (move: PointerEvent) => {
      const dx = move.clientX - start.x;
      const dy = move.clientY - start.y;
      if (!moved && Math.hypot(dx, dy) < 4) return; // drag threshold
      moved = true;
      latest = {
        ...latest,
        [id]: {
          x: Math.min(Math.max(4, origin.x + dx), window.innerWidth - CELL_W),
          y: Math.min(Math.max(MENU_H + 4, origin.y + dy), window.innerHeight - CELL_H - 90),
        },
      };
      setPos(latest);
    };
    const onUp = () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      if (moved) {
        // Snap to a loose grid so icons stay tidy.
        const p = latest[id];
        latest = { ...latest, [id]: { x: Math.round(p.x / 8) * 8, y: Math.round(p.y / 8) * 8 } };
        setPos(latest);
        persist(latest);
      }
    };
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", onUp);
  };

  const startBand = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || event.target !== event.currentTarget) return;
    setSelected([]);
    const x0 = event.clientX;
    const y0 = event.clientY;
    const el = event.currentTarget;
    el.setPointerCapture(event.pointerId);
    const onMove = (move: PointerEvent) => {
      const next = { x0, y0, x1: move.clientX, y1: move.clientY };
      setBand(next);
      if (!pos) return;
      const [l, r] = [Math.min(x0, move.clientX), Math.max(x0, move.clientX)];
      const [t, b] = [Math.min(y0, move.clientY), Math.max(y0, move.clientY)];
      setSelected(
        os.desktop.filter((id) => {
          const p = pos[id];
          return p.x + CELL_W > l && p.x < r && p.y + CELL_H > t && p.y < b;
        }),
      );
    };
    const onUp = () => {
      setBand(null);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
    };
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", onUp);
  };

  const nextWallpaper = () => {
    const index = wallpapers.findIndex((w) => w.id === wallpaper.id);
    setWallpaper(wallpapers[(index + 1) % wallpapers.length].id);
  };

  const light = wallpaper.tone === "light";

  return (
    <div
      ref={rootRef}
      className="absolute inset-0"
      onPointerDown={startBand}
      onContextMenu={(event) => {
        event.preventDefault();
        setMenu({ x: Math.min(event.clientX, window.innerWidth - 230), y: Math.min(event.clientY, window.innerHeight - 200) });
      }}
    >
      {pos
        ? os.desktop.map((id) => {
            const launcher = LAUNCHERS[id];
            const active = selected.includes(id);
            return (
              <button
                key={id}
                type="button"
                onPointerDown={dragIcon(id)}
                onDoubleClick={() => launch(id)}
                onKeyDown={(event) => event.key === "Enter" && launch(id)}
                aria-label={`${launcher.label} — double-click to open`}
                className="absolute flex w-[96px] select-none flex-col items-center gap-1 rounded-lg p-1.5 outline-none focus-visible:ring-2 focus-visible:ring-[#0a84ff]/70"
                style={{ left: pos[id].x, top: pos[id].y, touchAction: "none" }}
              >
                <span className={`grid h-[62px] w-[72px] place-items-center rounded-lg ${active ? "bg-black/20 ring-1 ring-white/25" : ""}`}>
                  <DesktopGlyph id={id} />
                </span>
                <span
                  className={`max-w-full truncate rounded-[4px] px-1.5 py-px text-[12px] font-medium ${
                    active
                      ? "bg-[#0a84ff] text-white"
                      : light
                        ? "text-[#1d1d1f] [text-shadow:0_1px_0_rgba(255,255,255,.7)]"
                        : "text-white [text-shadow:0_1px_3px_rgba(0,0,0,.8)]"
                  }`}
                >
                  {launcher.label}
                </span>
              </button>
            );
          })
        : null}

      {band ? (
        <div
          aria-hidden
          className="pointer-events-none fixed border border-white/60 bg-white/15"
          style={{
            left: Math.min(band.x0, band.x1),
            top: Math.min(band.y0, band.y1),
            width: Math.abs(band.x1 - band.x0),
            height: Math.abs(band.y1 - band.y0),
          }}
        />
      ) : null}

      {menu ? (
        <div
          role="menu"
          onPointerDown={(event) => event.stopPropagation()}
          className="fixed z-[9500] min-w-[220px] rounded-[9px] border border-black/10 bg-[var(--os-popover)] p-[5px] text-[13px] text-ink shadow-[0_12px_38px_rgba(0,0,0,.22)] backdrop-blur-2xl dark:border-white/10"
          style={{ left: menu.x, top: menu.y }}
        >
          {[
            { label: "New Terminal", run: () => openApp("terminal") },
            { label: "Open Finder", run: () => launch("finder") },
            { label: "Next Wallpaper", run: nextWallpaper },
            { label: "Change Wallpaper…", run: () => launch("settings") },
            { label: "Open the Portfolio", run: () => launch("safari") },
          ].map((item) => (
            <button
              key={item.label}
              type="button"
              role="menuitem"
              onClick={() => {
                setMenu(null);
                item.run();
              }}
              className="block w-full rounded-[5px] px-2.5 py-[3px] text-left hover:bg-[#0a84ff] hover:text-white"
            >
              {item.label}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
