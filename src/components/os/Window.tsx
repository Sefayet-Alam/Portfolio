"use client";

import { useEffect, useRef, useState } from "react";
import { DOCK_SPACE, MENU_H, type Win } from "@/lib/os/windows";
import { useOS } from "./OSContext";

type WindowProps = {
  win: Win;
  focused: boolean;
  children: React.ReactNode;
  /** Extra controls rendered in the title bar after the title. */
  toolbar?: React.ReactNode;
  dark?: boolean;
};

const MIN_W = 340;
const MIN_H = 220;

/**
 * A SefOS window: title-bar drag, corner resize, traffic lights
 * (close / minimize / zoom), open animation and minimize-to-dock genie.
 */
export function Window({ win, focused, children, toolbar, dark = false }: WindowProps) {
  const { dispatch } = useOS();
  const ref = useRef<HTMLDivElement | null>(null);
  const [genie, setGenie] = useState<{ x: number; y: number } | null>(null);
  const [visible, setVisible] = useState(!win.minimized);

  // Minimize: fly toward the dock icon, then hide. Restore: fly back.
  useEffect(() => {
    if (win.minimized) {
      const target = document.querySelector<HTMLElement>(`[data-dock-app="${win.app}"]`);
      const rect = target?.getBoundingClientRect();
      const x = rect ? rect.left + rect.width / 2 - (win.x + win.w / 2) : 0;
      const y = rect ? rect.top - (win.y + win.h / 2) : window.innerHeight;
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setGenie({ x, y });
      const timer = window.setTimeout(() => setVisible(false), 320);
      return () => window.clearTimeout(timer);
    }
    setVisible(true);
    const frame = requestAnimationFrame(() => setGenie(null));
    return () => cancelAnimationFrame(frame);
  }, [win.minimized, win.app, win.x, win.y, win.w, win.h]);

  const startDrag = (event: React.PointerEvent) => {
    if (win.maximized || event.button !== 0) return;
    if ((event.target as HTMLElement).closest("button, input, a")) return;
    dispatch({ type: "focus", id: win.id });
    const startX = event.clientX;
    const startY = event.clientY;
    const origin = { x: win.x, y: win.y };
    const el = event.currentTarget as HTMLElement;
    el.setPointerCapture(event.pointerId);

    const onMove = (move: PointerEvent) => {
      const x = Math.min(Math.max(origin.x + move.clientX - startX, 40 - win.w), window.innerWidth - 60);
      const y = Math.min(Math.max(origin.y + move.clientY - startY, MENU_H), window.innerHeight - 60);
      dispatch({ type: "move", id: win.id, x, y });
    };
    const onUp = () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
    };
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", onUp);
  };

  const startResize = (event: React.PointerEvent) => {
    event.stopPropagation();
    if (win.maximized) return;
    const startX = event.clientX;
    const startY = event.clientY;
    const origin = { w: win.w, h: win.h };
    const el = event.currentTarget as HTMLElement;
    el.setPointerCapture(event.pointerId);
    const onMove = (move: PointerEvent) => {
      const w = Math.max(MIN_W, Math.min(origin.w + move.clientX - startX, window.innerWidth - win.x - 8));
      const h = Math.max(MIN_H, Math.min(origin.h + move.clientY - startY, window.innerHeight - win.y - 8));
      dispatch({ type: "resize", id: win.id, w, h });
    };
    const onUp = () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
    };
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", onUp);
  };

  if (!visible && win.minimized) return null;

  const frame = win.maximized
    ? { left: 0, top: MENU_H, width: "100vw", height: `calc(100vh - ${MENU_H + DOCK_SPACE}px)` }
    : { left: win.x, top: win.y, width: win.w, height: win.h };

  return (
    <section
      ref={ref}
      role="dialog"
      aria-label={win.title}
      onPointerDown={() => dispatch({ type: "focus", id: win.id })}
      className={`os-window absolute flex flex-col overflow-hidden ${
        win.maximized ? "rounded-none" : "rounded-[12px]"
      } ${dark ? "bg-[#1e1e1e] text-[#f5f5f7]" : "bg-paper text-ink"}`}
      style={{
        ...frame,
        zIndex: win.z,
        boxShadow: focused
          ? "0 0 0 0.5px rgba(0,0,0,.28), 0 24px 70px rgba(0,0,0,.38), 0 8px 20px rgba(0,0,0,.18)"
          : "0 0 0 0.5px rgba(0,0,0,.2), 0 12px 34px rgba(0,0,0,.22)",
        transform: genie ? `translate(${genie.x}px, ${genie.y}px) scale(0.08)` : undefined,
        opacity: genie ? 0 : 1,
        transition: "transform 320ms cubic-bezier(.5,0,.75,0), opacity 320ms ease, box-shadow 200ms ease",
      }}
    >
      <header
        onPointerDown={startDrag}
        onDoubleClick={() => dispatch({ type: "toggleMax", id: win.id })}
        className={`flex h-[38px] shrink-0 touch-none select-none items-center gap-3 border-b px-3 ${
          dark ? "border-black/60 bg-[#2a2a2c]" : "border-line bg-[var(--os-titlebar)]"
        }`}
      >
        <div className="group/lights flex items-center gap-2">
          <button
            type="button"
            aria-label={`Close ${win.title}`}
            onClick={() => dispatch({ type: "close", id: win.id })}
            className="grid h-3 w-3 place-items-center rounded-full text-[9px] font-bold leading-none text-black/60 shadow-[inset_0_0_0_0.5px_rgba(0,0,0,.18)]" style={{ background: focused ? "#ff5f57" : "var(--os-lights-off)" }}
          >
            <span className="opacity-0 group-hover/lights:opacity-100">×</span>
          </button>
          <button
            type="button"
            aria-label={`Minimize ${win.title}`}
            onClick={() => dispatch({ type: "minimize", id: win.id })}
            className="grid h-3 w-3 place-items-center rounded-full text-[9px] font-bold leading-none text-black/60 shadow-[inset_0_0_0_0.5px_rgba(0,0,0,.18)]" style={{ background: focused ? "#febc2e" : "var(--os-lights-off)" }}
          >
            <span className="opacity-0 group-hover/lights:opacity-100">–</span>
          </button>
          <button
            type="button"
            aria-label={`${win.maximized ? "Restore" : "Zoom"} ${win.title}`}
            onClick={() => dispatch({ type: "toggleMax", id: win.id })}
            className="grid h-3 w-3 place-items-center rounded-full text-[8px] font-bold leading-none text-black/60 shadow-[inset_0_0_0_0.5px_rgba(0,0,0,.18)]" style={{ background: focused ? "#28c840" : "var(--os-lights-off)" }}
          >
            <span className="opacity-0 group-hover/lights:opacity-100">+</span>
          </button>
        </div>
        <p className={`min-w-0 flex-1 truncate text-center text-[13px] font-semibold ${focused ? "opacity-85" : "opacity-45"}`}>
          {win.title}
        </p>
        <div className="flex min-w-[54px] items-center justify-end gap-1">{toolbar}</div>
      </header>

      <div className="relative min-h-0 flex-1">{children}</div>

      {!win.maximized ? (
        <div
          onPointerDown={startResize}
          aria-hidden
          className="absolute bottom-0 right-0 h-5 w-5 cursor-nwse-resize touch-none"
        />
      ) : null}
    </section>
  );
}
