"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { BatteryFull, Wifi } from "lucide-react";
import { focusedWindow } from "@/lib/os/windows";
import { APPS, useOS } from "./OSContext";

type Item = { label: string; onSelect?: () => void; href?: string; disabled?: boolean } | "sep";

function useClock() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setNow(new Date());
    const timer = window.setInterval(() => setNow(new Date()), 15_000);
    return () => window.clearInterval(timer);
  }, []);
  return now;
}

export function MenuBar() {
  const { wm, dispatch, launch, openApp, wallpapers, wallpaper, setWallpaper, reboot } = useOS();
  const [open, setOpen] = useState<string | null>(null);
  const barRef = useRef<HTMLDivElement | null>(null);
  const now = useClock();
  const focused = focusedWindow(wm);

  useEffect(() => {
    if (!open) return;
    const close = (event: PointerEvent) => {
      if (!barRef.current?.contains(event.target as Node)) setOpen(null);
    };
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(null);
    window.addEventListener("pointerdown", close);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("pointerdown", close);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const nextWallpaper = () => {
    const index = wallpapers.findIndex((w) => w.id === wallpaper.id);
    setWallpaper(wallpapers[(index + 1) % wallpapers.length].id);
  };

  const menus: { id: string; label: string; bold?: boolean; items: Item[] }[] = [
    {
      id: "sa",
      label: "SA",
      items: [
        { label: "About Sefayet", onSelect: () => launch("about") },
        "sep",
        { label: "Settings…", onSelect: () => launch("settings") },
        { label: "Back to the portfolio", href: "/" },
        "sep",
        { label: "Restart…", onSelect: reboot },
      ],
    },
    {
      id: "app",
      label: focused ? APPS[focused.app].name : "Finder",
      bold: true,
      items: [
        { label: `About ${focused ? APPS[focused.app].name : "Finder"}`, onSelect: () => launch("about") },
        "sep",
        { label: "Close Window", disabled: !focused, onSelect: () => focused && dispatch({ type: "close", id: focused.id }) },
      ],
    },
    {
      id: "file",
      label: "File",
      items: [
        { label: "New Finder Window", onSelect: () => openApp("finder", { path: "" }, "Home") },
        { label: "New Terminal", onSelect: () => openApp("terminal") },
        "sep",
        { label: "Open Résumé", onSelect: () => launch("resume") },
      ],
    },
    {
      id: "view",
      label: "View",
      items: [
        { label: "Next Wallpaper", onSelect: nextWallpaper },
        { label: "Change Wallpaper…", onSelect: () => launch("settings") },
      ],
    },
    {
      id: "window",
      label: "Window",
      items: [
        { label: "Minimize", disabled: !focused, onSelect: () => focused && dispatch({ type: "minimize", id: focused.id }) },
        { label: "Zoom", disabled: !focused, onSelect: () => focused && dispatch({ type: "toggleMax", id: focused.id }) },
        "sep",
        { label: "Close All", disabled: !wm.windows.length, onSelect: () => dispatch({ type: "closeAll" }) },
      ],
    },
    {
      id: "go",
      label: "Go",
      items: [
        { label: "Projects", onSelect: () => launch("projects") },
        { label: "Experience", onSelect: () => launch("experience") },
        { label: "Research", onSelect: () => launch("research") },
        { label: "Gallery", onSelect: () => launch("gallery") },
      ],
    },
  ];

  const time = now
    ? now.toLocaleString("en-US", { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })
    : "";

  return (
    <div
      ref={barRef}
      role="menubar"
      className="absolute inset-x-0 top-0 z-[9000] flex h-[28px] items-center justify-between bg-[var(--os-menu)] px-2 text-[13px] text-ink shadow-[0_0.5px_0_rgba(0,0,0,.12)] backdrop-blur-2xl backdrop-saturate-150"
    >
      <div className="flex items-center">
        {menus.map((menu) => (
          <div key={menu.id} className="relative">
            <button
              type="button"
              role="menuitem"
              aria-haspopup="menu"
              aria-expanded={open === menu.id}
              onClick={() => setOpen((current) => (current === menu.id ? null : menu.id))}
              onPointerEnter={() => open && setOpen(menu.id)}
              className={`h-[22px] rounded-[5px] px-2.5 ${menu.bold ? "font-semibold" : "font-normal"} ${
                menu.id === "sa" ? "font-bold tracking-tight" : ""
              } ${open === menu.id ? "bg-black/10 dark:bg-white/15" : ""} ${
                ["view", "window", "go"].includes(menu.id) ? "hidden md:block" : ""
              }`}
            >
              {menu.label}
            </button>
            {open === menu.id ? (
              <div
                role="menu"
                className="absolute left-0 top-[25px] min-w-[220px] rounded-[9px] border border-black/10 bg-[var(--os-popover)] p-[5px] shadow-[0_12px_38px_rgba(0,0,0,.22),0_0_0_0.5px_rgba(0,0,0,.1)] backdrop-blur-2xl dark:border-white/10"
              >
                {menu.items.map((item, index) =>
                  item === "sep" ? (
                    <hr key={index} className="mx-2 my-[5px] border-line" />
                  ) : item.href ? (
                    <Link key={item.label} href={item.href} role="menuitem" className="block rounded-[5px] px-2.5 py-[3px] hover:bg-[#0a84ff] hover:text-white">
                      {item.label}
                    </Link>
                  ) : (
                    <button
                      key={item.label}
                      type="button"
                      role="menuitem"
                      disabled={item.disabled}
                      onClick={() => {
                        setOpen(null);
                        item.onSelect?.();
                      }}
                      className="block w-full rounded-[5px] px-2.5 py-[3px] text-left enabled:hover:bg-[#0a84ff] enabled:hover:text-white disabled:opacity-35"
                    >
                      {item.label}
                    </button>
                  ),
                )}
              </div>
            ) : null}
          </div>
        ))}
      </div>
      <div className="flex items-center gap-3 pr-2">
        <Wifi size={15} aria-hidden className="hidden sm:block" />
        <BatteryFull size={18} aria-hidden className="hidden sm:block" />
        <time suppressHydrationWarning>{time}</time>
      </div>
    </div>
  );
}
