"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Search, Wifi, WifiOff } from "lucide-react";
import { focusedWindow } from "@/lib/os/windows";
import { APPS, useOS } from "./OSContext";
import { SPOTLIGHT_EVENT } from "./Spotlight";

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

/* ---------- live status from the browser ---------- */

type BatteryManager = EventTarget & { level: number; charging: boolean; chargingTime: number; dischargingTime: number };
type BatteryState = { supported: boolean; level: number; charging: boolean; chargingTime: number; dischargingTime: number };

/** Battery Status API (Chromium); other browsers report `supported: false`. */
function useBattery() {
  const [state, setState] = useState<BatteryState | null>(null);
  useEffect(() => {
    const nav = navigator as Navigator & { getBattery?: () => Promise<BatteryManager> };
    if (!nav.getBattery) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setState({ supported: false, level: 1, charging: false, chargingTime: Infinity, dischargingTime: Infinity });
      return;
    }
    let battery: BatteryManager | null = null;
    const update = () =>
      battery &&
      setState({
        supported: true,
        level: battery.level,
        charging: battery.charging,
        chargingTime: battery.chargingTime,
        dischargingTime: battery.dischargingTime,
      });
    const events = ["levelchange", "chargingchange", "chargingtimechange", "dischargingtimechange"];
    nav
      .getBattery()
      .then((b) => {
        battery = b;
        update();
        events.forEach((e) => b.addEventListener(e, update));
      })
      .catch(() => setState({ supported: false, level: 1, charging: false, chargingTime: Infinity, dischargingTime: Infinity }));
    return () => {
      if (battery) events.forEach((e) => battery!.removeEventListener(e, update));
    };
  }, []);
  return state;
}

type Connection = EventTarget & { effectiveType?: string; downlink?: number; rtt?: number; saveData?: boolean };
type NetState = { online: boolean; type?: string; downlink?: number; rtt?: number };

/** navigator.onLine plus the Network Information API where available. */
function useNetwork() {
  const [state, setState] = useState<NetState>({ online: true });
  useEffect(() => {
    const conn = (navigator as Navigator & { connection?: Connection }).connection;
    const update = () =>
      setState({ online: navigator.onLine, type: conn?.effectiveType, downlink: conn?.downlink, rtt: conn?.rtt });
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    conn?.addEventListener("change", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
      conn?.removeEventListener("change", update);
    };
  }, []);
  return state;
}

function duration(seconds: number) {
  if (!Number.isFinite(seconds) || seconds <= 0) return null;
  const h = Math.floor(seconds / 3600);
  const m = Math.round((seconds % 3600) / 60);
  return `${h}:${String(m).padStart(2, "0")}`;
}

/** macOS-style battery glyph; the fill tracks the real level. */
function BatteryGlyph({ level, charging }: { level: number; charging: boolean }) {
  const low = level <= 0.2 && !charging;
  return (
    <svg width="25" height="12" viewBox="0 0 25 12" aria-hidden>
      <rect x="0.5" y="0.5" width="21" height="11" rx="3" fill="none" stroke="currentColor" strokeOpacity="0.45" />
      <rect x="22.5" y="4" width="1.8" height="4" rx="0.9" fill="currentColor" fillOpacity="0.45" />
      <rect x="2" y="2" width={Math.max(1.5, 18 * level)} height="8" rx="1.6" fill={low ? "#ff453a" : charging ? "#30d158" : "currentColor"} />
      {charging ? <path d="M12.4 1.6 8.2 6.6h2.9l-1.2 3.8 4.3-5.1h-2.9l1.1-3.7Z" fill="var(--os-menu-solid, #fff)" stroke="currentColor" strokeWidth="0.5" /> : null}
    </svg>
  );
}

function Toggle({ on, onChange, label }: { on: boolean; onChange: (value: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      className={`relative h-[22px] w-[38px] shrink-0 rounded-full transition-colors duration-200 ${on ? "bg-[#0a84ff]" : "bg-black/20 dark:bg-white/20"}`}
    >
      <span className={`absolute top-[2px] h-[18px] w-[18px] rounded-full bg-white shadow transition-[left] duration-200 ${on ? "left-[18px]" : "left-[2px]"}`} />
    </button>
  );
}

const PANEL =
  "absolute right-0 top-[25px] w-[300px] rounded-[12px] border border-black/10 bg-[var(--os-popover)] p-3 text-[13px] shadow-[0_12px_38px_rgba(0,0,0,.22),0_0_0_0.5px_rgba(0,0,0,.1)] backdrop-blur-2xl dark:border-white/10";

export function MenuBar() {
  const { wm, dispatch, launch, openApp, wallpapers, wallpaper, setWallpaper, reboot } = useOS();
  const [open, setOpen] = useState<string | null>(null);
  const barRef = useRef<HTMLDivElement | null>(null);
  const now = useClock();
  const battery = useBattery();
  const net = useNetwork();
  const [wifiOn, setWifiOn] = useState(true);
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
        "sep",
        { label: "Restart…", onSelect: reboot },
        "sep",
        { label: "Back to the Main Page", href: "/" },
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
      <div className="flex items-center gap-0.5 pr-1">
        {/* Battery */}
        <div className="relative hidden sm:block">
          <button
            type="button"
            aria-label="Battery status"
            aria-expanded={open === "battery"}
            onClick={() => setOpen((c) => (c === "battery" ? null : "battery"))}
            className={`flex h-[22px] items-center gap-1.5 rounded-[5px] px-2 ${open === "battery" ? "bg-black/10 dark:bg-white/15" : ""}`}
          >
            {battery?.supported ? <span className="text-[12px] tabular-nums">{Math.round((battery?.level ?? 1) * 100)}%</span> : null}
            <BatteryGlyph level={battery?.level ?? 1} charging={!!battery?.charging} />
          </button>
          {open === "battery" ? (
            <div role="dialog" aria-label="Battery" className={PANEL}>
              <div className="flex items-baseline justify-between px-1">
                <span className="font-semibold">Battery</span>
                {battery?.supported ? <span className="tabular-nums text-muted">{Math.round((battery?.level ?? 1) * 100)}%</span> : null}
              </div>
              {battery?.supported ? (
                <div className="mt-2 space-y-1 px-1 text-[12.5px]">
                  <div className="h-1.5 overflow-hidden rounded-full bg-black/10 dark:bg-white/15">
                    <div
                      className={`h-full rounded-full ${battery.charging ? "bg-[#30d158]" : battery.level <= 0.2 ? "bg-[#ff453a]" : "bg-[#0a84ff]"}`}
                      style={{ width: `${battery.level * 100}%` }}
                    />
                  </div>
                  <p className="pt-1.5 text-muted">
                    Power Source: <span className="text-ink">{battery.charging ? "Power Adapter" : "Battery"}</span>
                  </p>
                  {battery.charging ? (
                    <p className="text-muted">
                      {battery.level >= 1
                        ? "Fully charged"
                        : duration(battery.chargingTime)
                          ? `${duration(battery.chargingTime)} until full`
                          : "Charging"}
                    </p>
                  ) : duration(battery.dischargingTime) ? (
                    <p className="text-muted">{duration(battery.dischargingTime)} remaining</p>
                  ) : null}
                </div>
              ) : (
                <p className="mt-2 px-1 text-[12.5px] leading-5 text-muted">
                  This browser doesn&apos;t share battery details. Open SefOS in Chrome or Edge to see your real battery here.
                </p>
              )}
              <p className="mt-3 border-t border-line px-1 pt-2 text-[11px] text-muted">Live from your device via the browser.</p>
            </div>
          ) : null}
        </div>

        {/* Wi-Fi */}
        <div className="relative hidden sm:block">
          <button
            type="button"
            aria-label="Wi-Fi status"
            aria-expanded={open === "wifi"}
            onClick={() => setOpen((c) => (c === "wifi" ? null : "wifi"))}
            className={`flex h-[22px] items-center rounded-[5px] px-2 ${open === "wifi" ? "bg-black/10 dark:bg-white/15" : ""}`}
          >
            {wifiOn && net.online ? <Wifi size={15} aria-hidden /> : <WifiOff size={15} aria-hidden className="opacity-60" />}
          </button>
          {open === "wifi" ? (
            <div role="dialog" aria-label="Wi-Fi" className={PANEL}>
              <div className="flex items-center justify-between px-1">
                <span className="font-semibold">Wi-Fi</span>
                <Toggle on={wifiOn} onChange={setWifiOn} label="Wi-Fi" />
              </div>
              {wifiOn ? (
                <>
                  <p className="mt-3 px-1 text-[11px] font-semibold text-muted">{net.online ? "Known Network" : "No Connection"}</p>
                  <div className="mt-1 flex items-center gap-3 rounded-[8px] px-1 py-1.5">
                    <span
                      className={`grid h-7 w-7 place-items-center rounded-full text-white ${net.online ? "bg-[#0a84ff]" : "bg-black/25 dark:bg-white/25"}`}
                    >
                      {net.online ? <Wifi size={14} /> : <WifiOff size={14} />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium">{net.online ? "Your network" : "Offline"}</span>
                      <span className="block truncate text-[11.5px] text-muted">
                        {net.online
                          ? [net.type?.toUpperCase(), net.downlink ? `~${net.downlink} Mb/s` : null, net.rtt ? `${net.rtt} ms` : null]
                              .filter(Boolean)
                              .join(" · ") || "Connected"
                          : "Check your connection"}
                      </span>
                    </span>
                  </div>
                </>
              ) : (
                <p className="mt-3 px-1 text-[12.5px] text-muted">Wi-Fi is turned off in SefOS. Your real connection is untouched.</p>
              )}
              <button
                type="button"
                onClick={() => {
                  setOpen(null);
                  launch("safari");
                }}
                className="mt-2 block w-full rounded-[6px] border-t border-line px-1 pt-2 text-left hover:text-[#0a84ff]"
              >
                Open Browser…
              </button>
            </div>
          ) : null}
        </div>

        {/* Spotlight */}
        <button
          type="button"
          aria-label="Spotlight Search (Command K)"
          title="Spotlight (⌘K)"
          onClick={() => {
            setOpen(null);
            window.dispatchEvent(new Event(SPOTLIGHT_EVENT));
          }}
          className="flex h-[22px] items-center rounded-[5px] px-2 hover:bg-black/10 dark:hover:bg-white/15"
        >
          <Search size={14} aria-hidden />
        </button>

        <time suppressHydrationWarning className="pl-1.5">
          {time}
        </time>
      </div>
    </div>
  );
}
